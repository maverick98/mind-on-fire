import java.util.ArrayList;
import java.util.List;

public final class BPlusTree {
    private static final int CAPACITY = 3;

    public record Entry(int delivery, int runs) {}

    private interface Node {}

    private static final class Leaf implements Node {
        final List<Entry> entries = new ArrayList<>();
        Leaf next;
    }

    private static final class Branch implements Node {
        final List<Integer> separators = new ArrayList<>();
        final List<Node> children = new ArrayList<>();
    }

    private record Split(int separator, Node right) {}

    private Node root = new Leaf();

    public void put(int delivery, int runs) {
        Split split = put(root, new Entry(delivery, runs));
        if (split != null) {
            Branch newRoot = new Branch();
            newRoot.separators.add(split.separator());
            newRoot.children.add(root);
            newRoot.children.add(split.right());
            root = newRoot;
        }
    }

    private Split put(Node node, Entry entry) {
        if (node instanceof Leaf leaf) {
            int i = entryIndex(leaf, entry.delivery());
            if (i < leaf.entries.size()
                    && leaf.entries.get(i).delivery() == entry.delivery()) {
                leaf.entries.set(i, entry);
                return null;
            }
            leaf.entries.add(i, entry);
            return leaf.entries.size() > CAPACITY ? splitLeaf(leaf) : null;
        }

        Branch branch = (Branch) node;
        int i = childIndex(branch, entry.delivery());
        Split split = put(branch.children.get(i), entry);
        if (split == null) {
            return null;
        }
        branch.separators.add(i, split.separator());
        branch.children.add(i + 1, split.right());
        return branch.separators.size() > CAPACITY ? splitBranch(branch) : null;
    }

    private Split splitLeaf(Leaf left) {
        int mid = left.entries.size() / 2;
        Leaf right = new Leaf();
        right.entries.addAll(left.entries.subList(mid, left.entries.size()));
        left.entries.subList(mid, left.entries.size()).clear();

        right.next = left.next;
        left.next = right;

        return new Split(right.entries.get(0).delivery(), right);
    }

    private Split splitBranch(Branch left) {
        int mid = left.separators.size() / 2;
        int promoted = left.separators.get(mid);
        Branch right = new Branch();

        right.separators.addAll(left.separators.subList(mid + 1, left.separators.size()));
        right.children.addAll(left.children.subList(mid + 1, left.children.size()));
        left.separators.subList(mid, left.separators.size()).clear();
        left.children.subList(mid + 1, left.children.size()).clear();

        return new Split(promoted, right);
    }

    private static int entryIndex(Leaf leaf, int key) {
        int i = 0;
        while (i < leaf.entries.size() && leaf.entries.get(i).delivery() < key) {
            i++;
        }
        return i;
    }

    private static int childIndex(Branch branch, int key) {
        int i = 0;
        while (i < branch.separators.size() && key >= branch.separators.get(i)) {
            i++;
        }
        return i;
    }

    public List<Entry> range(int from, int to) {
        Node node = root;
        while (node instanceof Branch branch) {
            node = branch.children.get(childIndex(branch, from));
        }

        Leaf leaf = (Leaf) node;
        int i = entryIndex(leaf, from);
        List<Entry> result = new ArrayList<>();
        while (leaf != null) {
            while (i < leaf.entries.size()) {
                Entry entry = leaf.entries.get(i++);
                if (entry.delivery() > to) {
                    return result;
                }
                result.add(entry);
            }
            leaf = leaf.next;
            i = 0;
        }
        return result;
    }

    public static void main(String[] args) {
        BPlusTree tree = new BPlusTree();
        tree.put(104, 1);
        tree.put(106, 4);
        tree.put(108, 0);
        tree.put(107, 2);
        System.out.println(tree.range(106, 108));
    }
}