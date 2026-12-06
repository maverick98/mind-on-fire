package course.labs;

import jakarta.annotation.Resource;
import jakarta.ejb.embeddable.EJBContainer;
import jakarta.jms.ConnectionFactory;
import jakarta.jms.Queue;
import java.io.File;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import org.junit.Test;
import static org.junit.Assert.assertEquals;

public class MdbLabTest {
    @Resource
    private ConnectionFactory factory;

    @Resource(name = "CourseInvoice")
    private Queue queue;

    @Test
    public void containerRedeliversAfterRollback() throws Exception {
        try (var container = EJBContainer.createEJBContainer(
                Map.of(EJBContainer.MODULES, new File("target/test-classes")))) {
            container.getContext().bind("inject", this);
            try (var producer = factory.createContext()) {
                var command = producer.createTextMessage("Generate an invoice for order 42");
                command.setStringProperty("operationId", "invoice-42");
                producer.createProducer().send(queue, command);
            }
            assertEquals("invoice-42", InvoiceMdb.REDELIVERED.get(12, TimeUnit.SECONDS));
        }
    }
}
