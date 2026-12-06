package course.labs;

import jakarta.jms.JMSContext;
import jakarta.jms.Message;
import java.nio.file.Path;
import org.apache.activemq.artemis.core.config.impl.ConfigurationImpl;
import org.apache.activemq.artemis.core.server.embedded.EmbeddedActiveMQ;
import org.apache.activemq.artemis.jms.client.ActiveMQConnectionFactory;
import org.springframework.jms.core.JmsTemplate;

public final class JmsDemo {
    public static void main(String[] args) throws Exception {
        var work = Path.of("target", "artemis-lab").toAbsolutePath();
        var config = new ConfigurationImpl();
        config.setPersistenceEnabled(false).setSecurityEnabled(false);
        config.setBindingsDirectory(work.resolve("bindings").toString());
        config.setJournalDirectory(work.resolve("journal").toString());
        config.setPagingDirectory(work.resolve("paging").toString());
        config.setLargeMessagesDirectory(work.resolve("large").toString());
        config.addAcceptorConfiguration("in-vm", "vm://0");
        var broker = new EmbeddedActiveMQ().setConfiguration(config);
        broker.start();
        try (var factory = new ActiveMQConnectionFactory("vm://0")) {
            if (args.length > 0 && args[0].equals("spring")) {
                springTemplate(factory);
            } else {
                rollbackAndReplay(factory);
            }
        } finally {
            broker.stop();
        }
    }

    private static void rollbackAndReplay(ActiveMQConnectionFactory factory) throws Exception {
        try (var producer = factory.createContext()) {
            var queue = producer.createQueue("course.invoice");
            var command = producer.createTextMessage("Generate invoice for order 42");
            command.setStringProperty("operationId", "invoice-42");
            producer.createProducer().send(queue, command);
            try (var worker = factory.createContext(JMSContext.SESSION_TRANSACTED);
                 var receiver = worker.createConsumer(queue)) {
                var first = required(receiver.receive(3000));
                System.out.println("First delivery: " + first.getStringProperty("operationId"));
                worker.rollback();
            }
            try (var worker = factory.createContext(JMSContext.SESSION_TRANSACTED);
                 var receiver = worker.createConsumer(queue)) {
                var replay = required(receiver.receive(3000));
                if (!replay.getJMSRedelivered() || replay.getIntProperty("JMSXDeliveryCount") < 2) {
                    throw new IllegalStateException("Expected a redelivered command.");
                }
                System.out.println("Redelivered " + replay.getStringProperty("operationId") +
                        " with count " + replay.getIntProperty("JMSXDeliveryCount"));
                worker.commit();
            }
        }
    }

    private static Message required(Message message) {
        if (message == null) throw new IllegalStateException("Timed out waiting for the command.");
        return message;
    }

    private static void springTemplate(ActiveMQConnectionFactory factory) {
        var template = new JmsTemplate(factory);
        template.setReceiveTimeout(3000);
        template.convertAndSend("course.spring", "invoice-42");
        var result = template.receiveAndConvert("course.spring");
        if (!"invoice-42".equals(result)) throw new IllegalStateException("Unexpected JMS result: " + result);
        System.out.println("Spring JmsTemplate used the supplied Artemis ConnectionFactory: " + result);
    }
}
