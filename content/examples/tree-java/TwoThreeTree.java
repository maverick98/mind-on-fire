import java.util.ArrayList;
import java.util.List;

public class TwoThreeTree {
    private static final class Node {
        final List<Integer> keys;
        final List<Node> children;

        Node(List<Integer> keys, List<Node> children) {
            this.keys = new ArrayList<>(keys);
            this.children = new ArrayList<>(children);
        }
    }

    private record Split(int median, Node left, Node right) {}

    private Node root = new Node(List.of(), List.of());

    public void insert(int key) {
        Split split = insert(root, key);

        // A split that reaches the root adds a level to the tree.
        if (split != null) {
            root = new Node(
                    List.of(split.median()),
                    List.of(split.left(), split.right()));
        }
    }

    private Split insert(Node node, int key) {
        // Find the insertion position or the child to descend into.
        int i = 0;
        while (i < node.keys.size() && node.keys.get(i) < key) {
            i++;
        }

        // This tree stores each key once.
        if (i < node.keys.size() && node.keys.get(i) == key) {
            return null;
        }

        if (node.children.isEmpty()) {
            node.keys.add(i, key);
        } else {
            Split childSplit = insert(node.children.get(i), key);

            // Null means the parent has no split to handle.
            if (childSplit == null) {
                return null;
            }

            // Take the promoted key and replace one child with two.
            node.keys.add(i, childSplit.median());
            node.children.set(i, childSplit.left());
            node.children.add(i + 1, childSplit.right());
        }

        return node.keys.size() == 3 ? split(node) : null;
    }

    private Split split(Node node) {
        boolean leaf = node.children.isEmpty();

        Node left = new Node(
                List.of(node.keys.get(0)),
                leaf ? List.of() : node.children.subList(0, 2));

        Node right = new Node(
                List.of(node.keys.get(2)),
                leaf ? List.of() : node.children.subList(2, 4));

        return new Split(node.keys.get(1), left, right);
    }

    // The demo encodes ball 10.4 as the integer 104.
    private static String label(int key) {
        return (key / 10) + "." + (key % 10);
    }

    public void print() {
        List<Node> level = List.of(root);

        while (!level.isEmpty()) {
            List<Node> next = new ArrayList<>();

            for (Node node : level) {
                System.out.print(
                        node.keys.stream().map(TwoThreeTree::label).toList() + " ");
                next.addAll(node.children);
            }

            System.out.println();
            level = next;
        }
    }

    public static void main(String[] args) {
        TwoThreeTree tree = new TwoThreeTree();

        // Match 80 insertion order.
        for (int key : new int[] {103, 105, 104, 106, 111, 112, 113}) {
            tree.insert(key);
        }

        tree.print();
    }
}