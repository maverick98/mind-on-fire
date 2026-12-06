package course.labs;

import jakarta.annotation.Resource;
import jakarta.ejb.ActivationConfigProperty;
import jakarta.ejb.MessageDriven;
import jakarta.ejb.MessageDrivenContext;
import jakarta.ejb.TransactionAttribute;
import jakarta.ejb.TransactionAttributeType;
import jakarta.jms.JMSException;
import jakarta.jms.Message;
import jakarta.jms.MessageListener;
import java.util.concurrent.CompletableFuture;

@MessageDriven(name = "CourseInvoice", activationConfig = {
    @ActivationConfigProperty(propertyName = "destinationType", propertyValue = "jakarta.jms.Queue"),
    @ActivationConfigProperty(propertyName = "destination", propertyValue = "CourseInvoice")
})
@TransactionAttribute(TransactionAttributeType.REQUIRED)
public class InvoiceMdb implements MessageListener {
    // Test observation only; the demo does not use this as workflow state.
    static final CompletableFuture<String> REDELIVERED = new CompletableFuture<>();

    @Resource
    private MessageDrivenContext context;

    @Override
    public void onMessage(Message message) {
        try {
            int attempt = message.getIntProperty("JMSXDeliveryCount");
            if (attempt == 1) {
                System.out.println("MDB first delivery; marking the transaction for rollback.");
                context.setRollbackOnly();
                return;
            }
            REDELIVERED.complete(message.getStringProperty("operationId"));
            System.out.println("MDB redelivery, attempt " + attempt);
        } catch (JMSException failure) {
            throw new IllegalStateException(failure);
        }
    }
}
