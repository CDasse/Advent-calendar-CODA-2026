package children;

public final class ChildBehaviour {

    public static final char POSITIVE_BEHAVIOR = '+';

    public static boolean isChildBehaviorCorrect(String report) {
        return isValidReport(report) && hasWellBehaved(report);
    }

    private static boolean hasWellBehaved(String report) {
        return report.chars()
                .filter(ChildBehaviour::isPositiveBehavior)
                .count() > report.length() / 2;
    }

    private static boolean isPositiveBehavior(int currentChar) {
        return currentChar == POSITIVE_BEHAVIOR;
    }

    private static boolean isValidReport(String childActions) {
        return !(childActions == null || childActions.isEmpty());
    }
}