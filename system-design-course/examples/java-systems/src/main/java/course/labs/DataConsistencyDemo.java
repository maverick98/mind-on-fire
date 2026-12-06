package course.labs;

import org.h2.jdbcx.JdbcDataSource;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DataSourceTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

public final class DataConsistencyDemo {
    private static final class SimulatedFailure extends RuntimeException {}

    public static void main(String[] args) {
        var source = new JdbcDataSource();
        source.setURL("jdbc:h2:mem:course_data;DB_CLOSE_DELAY=-1");
        var db = new JdbcTemplate(source);
        var transaction = new TransactionTemplate(new DataSourceTransactionManager(source));
        db.execute("create table inventory (sku varchar(30) primary key, available int not null check (available >= 0))");
        db.execute("create table orders (operation_id varchar(30) primary key)");
        db.execute("create table outbox (operation_id varchar(30) primary key, event_name varchar(30) not null)");
        db.update("insert into inventory values ('sku-1', 1)");

        try {
            reserve(db, transaction, "order-42", true);
            throw new IllegalStateException("Expected the simulated failure");
        } catch (SimulatedFailure expected) {
            System.out.println("Failed after writing the order and outbox.");
        }
        expect(db.queryForObject("select available from inventory", Integer.class), 1);
        expect(db.queryForObject("select count(*) from orders", Integer.class), 0);
        expect(db.queryForObject("select count(*) from outbox", Integer.class), 0);
        reserve(db, transaction, "order-42", false);
        reserve(db, transaction, "order-42", false);
        reserve(db, transaction, "order-43", false);
        expect(db.queryForObject("select available from inventory", Integer.class), 0);
        expect(db.queryForObject("select count(*) from orders", Integer.class), 1);
        expect(db.queryForObject("select count(*) from outbox", Integer.class), 1);
        System.out.println("PASS: rollback restored inventory; repeat and a second order produced one outbox row.");
    }

    private static void reserve(JdbcTemplate db, TransactionTemplate tx, String id, boolean simulateFailure) {
        try {
            tx.executeWithoutResult(status -> {
                db.update("insert into orders values (?)", id);
                int updated = db.update("update inventory set available=available-1 where sku='sku-1' and available>0");
                if (updated != 1) {
                    status.setRollbackOnly();
                    return;
                }
                db.update("insert into outbox values (?, 'OrderReserved')", id);
                if (simulateFailure) throw new SimulatedFailure();
            });
        } catch (DuplicateKeyException duplicate) {
            System.out.println("Previously applied operation: " + id);
        }
    }

    private static void expect(Number actual, long expected) {
        if (actual == null || actual.longValue() != expected) {
            throw new IllegalStateException("Expected " + expected + ", got " + actual);
        }
    }
}
