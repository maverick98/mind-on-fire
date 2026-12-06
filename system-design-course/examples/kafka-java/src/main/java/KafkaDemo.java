import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Properties;
import java.util.concurrent.ExecutionException;

import org.apache.kafka.clients.consumer.ConsumerConfig;
import org.apache.kafka.clients.consumer.ConsumerRecords;
import org.apache.kafka.clients.consumer.KafkaConsumer;
import org.apache.kafka.clients.consumer.OffsetAndMetadata;
import org.apache.kafka.clients.producer.KafkaProducer;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.clients.producer.RecordMetadata;
import org.apache.kafka.common.TopicPartition;
import org.apache.kafka.common.serialization.StringDeserializer;
import org.apache.kafka.common.serialization.StringSerializer;

public class KafkaDemo {
    private static final String TOPIC = "course.orders";
    private static final String BOOTSTRAP = System.getenv().getOrDefault(
            "COURSE_KAFKA_BOOTSTRAP", "localhost:9092");
    private static final Duration IDLE_LIMIT = Duration.ofSeconds(10);

    public static void main(String[] args) throws InterruptedException, ExecutionException {
        if (args.length != 1) {
            throw new IllegalArgumentException("Use produce, consume, crash, resume, or transaction");
        }
        switch (args[0]) {
            case "produce" -> produce();
            case "consume" -> consume("course.java.orders", false);
            case "crash" -> consume("course.java.replay", true);
            case "resume" -> consume("course.java.replay", false);
            case "transaction" -> publishTransactionExample();
            default -> throw new IllegalArgumentException("Unknown mode: " + args[0]);
        }
    }

    private static Properties producerSettings() {
        Properties settings = new Properties();
        settings.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, BOOTSTRAP);
        settings.put(ProducerConfig.ACKS_CONFIG, "all");
        settings.put(ProducerConfig.ENABLE_IDEMPOTENCE_CONFIG, true);
        settings.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        settings.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        return settings;
    }

    private static void produce() throws InterruptedException, ExecutionException {
        try (KafkaProducer<String, String> producer = new KafkaProducer<>(producerSettings())) {
            publish(producer, "order-42", "placed");
            publish(producer, "order-43", "placed");
            publish(producer, "order-42", "paid");
        }
    }

    private static void publish(KafkaProducer<String, String> producer, String key, String value)
            throws InterruptedException, ExecutionException {
        RecordMetadata metadata = producer.send(new ProducerRecord<>(TOPIC, key, value)).get();
        System.out.printf("Appended %s=%s to partition %d, offset %d%n",
                key, value, metadata.partition(), metadata.offset());
    }

    private static void publishTransactionExample() throws InterruptedException, ExecutionException {
        Properties settings = producerSettings();
        settings.put(ProducerConfig.TRANSACTIONAL_ID_CONFIG, "course.java.transactions");
        try (KafkaProducer<String, String> producer = new KafkaProducer<>(settings)) {
            producer.initTransactions();
            producer.beginTransaction();
            publish(producer, "order-42", "aborted-demo");
            producer.abortTransaction();

            producer.beginTransaction();
            publish(producer, "order-42", "committed-demo");
            producer.commitTransaction();
        }
    }

    private static void consume(String group, boolean exitBeforeCommit) {
        Properties settings = new Properties();
        settings.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, BOOTSTRAP);
        settings.put(ConsumerConfig.GROUP_ID_CONFIG, group);
        settings.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        settings.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        settings.put(ConsumerConfig.ISOLATION_LEVEL_CONFIG, "read_committed");
        settings.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        settings.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);

        try (KafkaConsumer<String, String> consumer = new KafkaConsumer<>(settings)) {
            consumer.subscribe(List.of(TOPIC));
            long lastRecordAt = System.nanoTime();
            while (System.nanoTime() - lastRecordAt < IDLE_LIMIT.toNanos()) {
                ConsumerRecords<String, String> records = consumer.poll(Duration.ofMillis(500));
                if (records.isEmpty()) continue;

                Map<TopicPartition, OffsetAndMetadata> nextOffsets = new HashMap<>();
                for (var record : records) {
                    // Printing is the side effect. A real sink needs a durable deduplication key.
                    System.out.printf("Processed %s=%s at partition %d, offset %d%n",
                            record.key(), record.value(), record.partition(), record.offset());
                    if (exitBeforeCommit) {
                        System.out.println("Simulating a lost commit. Exiting with auto-commit disabled.");
                        return;
                    }
                    nextOffsets.put(new TopicPartition(record.topic(), record.partition()),
                            new OffsetAndMetadata(record.offset() + 1));
                }
                consumer.commitSync(nextOffsets);
                lastRecordAt = System.nanoTime();
            }
        }
    }
}
