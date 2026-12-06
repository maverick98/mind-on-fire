package course.labs;

import java.io.BufferedInputStream;
import java.io.EOFException;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

public final class MemcachedDemo {
    private static final int PORT = Integer.parseInt(System.getenv().getOrDefault("COURSE_MEMCACHED_PORT", "11211"));
    private static final String KEY = "course:catalog:" + UUID.randomUUID();

    public static void main(String[] args) throws Exception {
        boolean outage = args.length > 0 && args[0].equals("outage");
        if (outage) {
            try {
                get();
                throw new IllegalStateException("Stop the workshop cache before running outage mode");
            } catch (IOException expected) {
                System.out.println("Confirmed the workshop cache is unavailable.");
            }
        }
        var value = readThrough();
        if (!outage) {
            var cached = get();
            if (!value.equals(cached)) throw new IllegalStateException("Expected a cache hit after filling");
            System.out.println("Verified a cache hit: " + cached);
        }
    }

    private static String readThrough() {
        try {
            String cached = get();
            if (cached != null) {
                System.out.println("Cache hit: " + cached);
                return cached;
            }
            System.out.println("Cache miss.");
        } catch (IOException error) {
            System.out.println("Cache unavailable: " + error.getClass().getSimpleName());
        }
        // This fixture stands in for a separately rate-limited authoritative store.
        String value = "Catalog product 99 · revision 7";
        System.out.println("Read from the origin fixture: " + value);
        try {
            set(value);
        } catch (IOException error) {
            System.out.println("Cache fill failed; the origin response is still usable.");
        }
        return value;
    }

    private static String get() throws IOException {
        try (var socket = connect()) {
            write(socket, "get " + KEY + "\r\n");
            var input = new BufferedInputStream(socket.getInputStream());
            String header = line(input);
            if (header.equals("END")) return null;
            String[] fields = header.split(" ");
            if (fields.length != 4 || !fields[0].equals("VALUE") || !fields[1].equals(KEY)) {
                throw new IOException("Unexpected response line");
            }
            int count;
            try { count = Integer.parseInt(fields[3]); }
            catch (NumberFormatException invalid) { throw new IOException("Invalid byte count", invalid); }
            if (count < 0 || count > 65536) throw new IOException("Payload exceeds the lab limit");
            byte[] payload = input.readNBytes(count);
            if (payload.length != count || !line(input).isEmpty() || !line(input).equals("END")) {
                throw new EOFException("Incomplete VALUE response");
            }
            return new String(payload, StandardCharsets.UTF_8);
        }
    }

    private static void set(String value) throws IOException {
        byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
        try (var socket = connect()) {
            write(socket, "set " + KEY + " 0 30 " + bytes.length + "\r\n");
            socket.getOutputStream().write(bytes);
            write(socket, "\r\n");
            if (!line(new BufferedInputStream(socket.getInputStream())).equals("STORED")) {
                throw new IOException("Cache declined the write");
            }
        }
    }

    private static Socket connect() throws IOException {
        var socket = new Socket();
        try {
            socket.connect(new InetSocketAddress("127.0.0.1", PORT), 400);
            socket.setSoTimeout(400);
            return socket;
        } catch (IOException error) {
            socket.close();
            throw error;
        }
    }

    private static void write(Socket socket, String command) throws IOException {
        socket.getOutputStream().write(command.getBytes(StandardCharsets.US_ASCII));
        socket.getOutputStream().flush();
    }

    private static String line(BufferedInputStream input) throws IOException {
        var result = new StringBuilder();
        for (int i = 0; i < 1024; i++) {
            int next = input.read();
            if (next == -1) throw new EOFException("Truncated cache response");
            if (next == '\r') {
                if (input.read() != '\n') throw new IOException("Expected CRLF");
                return result.toString();
            }
            result.append((char) next);
        }
        throw new IOException("Cache response line too long");
    }
}
