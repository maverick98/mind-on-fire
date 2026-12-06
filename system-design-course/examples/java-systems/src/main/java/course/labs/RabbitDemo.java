package course.labs;

import com.rabbitmq.client.AMQP;
import com.rabbitmq.client.Channel;
import com.rabbitmq.client.ConnectionFactory;
import com.rabbitmq.client.GetResponse;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

public final class RabbitDemo {
    public static void main(String[] args) throws Exception {
        var factory = new ConnectionFactory();
        factory.setUri(System.getenv().getOrDefault("COURSE_RABBIT_URI",
                "amqp://guest:guest@127.0.0.1:5672/"));
        try (var connection = factory.newConnection()) {
            String queue;
            String id = "invoice-" + UUID.randomUUID();
            boolean unroutable = args.length > 0 && args[0].equals("unroutable");
            try (var first = connection.createChannel()) {
                queue = first.queueDeclare("", false, true, true, null).getQueue();
                var returned = new AtomicReference<String>();
                first.addReturnListener(message -> returned.set(message.getReplyText()));
                first.confirmSelect();
                var properties = new AMQP.BasicProperties.Builder().messageId(id)
                        .contentType("text/plain; charset=utf-8").build();
                first.basicPublish("", unroutable ? queue + "-absent" : queue, true, properties,
                        "Generate invoice for order 42".getBytes(StandardCharsets.UTF_8));
                first.waitForConfirmsOrDie(5000);
                System.out.println("Publisher confirm received.");
                if (unroutable) {
                    if (returned.get() == null) throw new IllegalStateException("Expected a mandatory return.");
                    System.out.println("Mandatory return: " + returned.get());
                    return;
                }
                var delivery = take(first, queue);
                System.out.println("First delivery " + delivery.getProps().getMessageId() +
                        " redelivered=" + delivery.getEnvelope().isRedeliver());
                // Deliberately close the channel without acknowledging.
            }
            try (var second = connection.createChannel()) {
                var delivery = take(second, queue);
                if (!id.equals(delivery.getProps().getMessageId()) || !delivery.getEnvelope().isRedeliver()) {
                    throw new IllegalStateException("Expected redelivery with the original message ID.");
                }
                // A real worker first commits an idempotent effect.
                second.basicAck(delivery.getEnvelope().getDeliveryTag(), false);
                System.out.println("Redelivered " + id + " and acknowledged on the receiving channel.");
            }
        }
    }

    private static GetResponse take(Channel channel, String queue) throws Exception {
        for (int i = 0; i < 20; i++) {
            var response = channel.basicGet(queue, false);
            if (response != null) return response;
            Thread.sleep(100);
        }
        throw new IllegalStateException("Timed out waiting for a delivery.");
    }
}
