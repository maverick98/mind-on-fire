import java.util.ArrayList;
import java.util.List;

public final class BTree {
    private static final int T = 2;
    private static final int MAX_KEYS = 2 * T - 1;

    private static final class Node {
        final List<Integer> keys = new ArrayList<>();
        final List<Node> children = new ArrayList<>();

        boolean isLeaf() {
            return children.isEmpty();
        }

        boolean isFull() {
            return keys.size() == MAX_KEYS;
        }
    }

    private Node root = new Node();

    public boolean insert(int key) {
        if (contains(key)) {
            return false;
        }

        if (root.isFull()) {
            Node newRoot = new Node();
            newRoot.children.add(root);
            splitChild(newRoot, 0);
            root = newRoot;
        }

        insertNonFull(root, key);
        return true;
    }

    public boolean contains(int key) {
        Node node = root;

        while (true) {
            int i = findSlot(node, key);

            if (i < node.keys.size() && node.keys.get(i) == key) {
                return true;
            }

            if (node.isLeaf()) {
                return false;
            }

            node = node.children.get(i);
        }
    }

    private void insertNonFull(Node node, int key) {
        int i = findSlot(node, key);

        if (node.isLeaf()) {
            node.keys.add(i, key);
            return;
        }

        if (node.children.get(i).isFull()) {
            splitChild(node, i);

            // The promoted key now separates child i from child i + 1.
            if (key > node.keys.get(i)) {
                i++;
            }
        }

        insertNonFull(node.children.get(i), key);
    }

    private void splitChild(Node parent, int i) {
        Node left = parent.children.get(i);
        Node right = new Node();

        int median = left.keys.get(T - 1);

        right.keys.addAll(left.keys.subList(T, left.keys.size()));
        left.keys.subList(T - 1, left.keys.size()).clear();

        if (!left.isLeaf()) {
            right.children.addAll(left.children.subList(T, left.children.size()));
            left.children.subList(T, left.children.size()).clear();
        }

        parent.keys.add(i, median);
        parent.children.add(i + 1, right);
    }

    private static int findSlot(Node node, int key) {
        int i = 0;
        while (i < node.keys.size() && node.keys.get(i) < key) {
            i++;
        }
        return i;
    }

    public static void main(String[] args) {
        BTree tree = new BTree();

        for (int key : new int[] {104, 106, 108, 107}) {
            tree.insert(key);
        }

        System.out.println("Root:  " + tree.root.keys);
        System.out.println("Left:  " + tree.root.children.get(0).keys);
        System.out.println("Right: " + tree.root.children.get(1).keys);
    }
}