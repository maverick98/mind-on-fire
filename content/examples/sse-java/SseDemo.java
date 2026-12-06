import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.concurrent.Executors;

public class SseDemo {
    private static final String EVENTS_PATH = "/jobs/42/events";
    private static final List<JobEvent> HISTORY = List.of(
            new JobEvent(101, 20), new JobEvent(102, 40), new JobEvent(103, 60),
            new JobEvent(104, 80), new JobEvent(105, 100));

    public static void main(String[] args) throws IOException {
        int port = args.length == 0 ? 8766 : Integer.parseInt(args[0]);
        byte[] page = Files.readAllBytes(Path.of("index.html"));
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", port), 0);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.createContext(EVENTS_PATH, SseDemo::stream);
        server.createContext("/", exchange -> {
            try (exchange) {
                if (!isGet(exchange, "/")) return;
                exchange.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
                exchange.sendResponseHeaders(200, page.length);
                exchange.getResponseBody().write(page);
            }
        });
        server.start();
        System.out.printf("Open http://127.0.0.1:%d/%n", server.getAddress().getPort());
    }

    private static void stream(HttpExchange exchange) throws IOException {
        try (exchange) {
            if (!isGet(exchange, EVENTS_PATH)) return;

            String cursor = exchange.getRequestHeaders().getFirst("Last-Event-ID");
            System.out.printf("GET %s, Last-Event-ID: %s%n", EVENTS_PATH,
                    cursor == null ? "(absent)" : cursor);

            int next = cursor == null ? 0 : indexAfter(cursor);
            if (next < 0) {
                exchange.sendResponseHeaders(400, -1);
                return;
            }
            if (next == HISTORY.size()) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            exchange.getResponseHeaders().set("Content-Type", "text/event-stream; charset=utf-8");
            exchange.getResponseHeaders().set("Cache-Control", "no-cache");
            exchange.sendResponseHeaders(200, 0); // Stream without a fixed body length.

            try (OutputStream out = exchange.getResponseBody()) {
                write(out, "retry: 800\n\n");
                for (int i = next; i < HISTORY.size(); i++) {
                    JobEvent event = HISTORY.get(i);
                    Thread.sleep(450); // Slow down the stream so each step is visible.
                    String fields = event.fields();
                    if (cursor == null && event.id() == 103) {
                        write(out, fields); // The blank line is deliberately withheld.
                        System.out.println("Closing the stream in the middle of event 103");
                        return;
                    }
                    write(out, fields + "\n"); // Second newline ends the block.
                    System.out.printf("Sent complete event %d%n", event.id());
                }
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
            } catch (IOException disconnected) {
                System.out.println("Client disconnected while streaming");
            }
        }
    }

    private static int indexAfter(String cursor) {
        for (int i = 0; i < HISTORY.size(); i++) {
            if (Integer.toString(HISTORY.get(i).id()).equals(cursor)) return i + 1;
        }
        return -1;
    }

    private static boolean isGet(HttpExchange exchange, String path) throws IOException {
        if (!path.equals(exchange.getRequestURI().getPath())) {
            exchange.sendResponseHeaders(404, -1);
            return false;
        }
        if (!"GET".equals(exchange.getRequestMethod())) {
            exchange.getResponseHeaders().set("Allow", "GET");
            exchange.sendResponseHeaders(405, -1);
            return false;
        }
        return true;
    }

    private static void write(OutputStream out, String text) throws IOException {
        out.write(text.getBytes(StandardCharsets.UTF_8));
        out.flush();
    }

    private record JobEvent(int id, int percent) {
        String fields() {
            String type = percent == 100 ? "done" : "progress";
            return "id: " + id + "\nevent: " + type + "\ndata: " + percent + "\n";
        }
    }
}
