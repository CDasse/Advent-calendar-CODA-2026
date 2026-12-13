package rover;

public final class Rover {
    public int x = 0;
    public int y = 0;
    public String direction = "N";

    public Result execute(String commands) {
        String lastResult = null;

        for (char command : commands.toCharArray()) {
            if (command == 'L') turnLeft();
            if (command == 'R') turnRight();
            if (command == 'M') moveForward();
            if (command == 'B') moveBackward();
            if (command == 'S') lastResult = scan();
            if (command == 'T') teleport();
            if (command == 'X') executeInternalRoutine();
        }

        return new Result(getPosition(), direction, lastResult);
    }

    public void turnLeft() {
        String[] order = { "N", "W", "S", "E" };
        direction = order[(indexOf(order, direction) + 1) % 4];
    }

    public void turnRight() {
        String[] order = { "N", "E", "S", "W" };
        direction = order[(indexOf(order, direction) + 1) % 4];
    }

    public void moveForward() {
        if (direction.equals("N")) y++;
        if (direction.equals("S")) y--;
        if (direction.equals("E")) x++;
        if (direction.equals("W")) x--;
    }

    public void moveBackward() {
        if (direction.equals("N")) y--;
        if (direction.equals("S")) y++;
        if (direction.equals("E")) x--;
        if (direction.equals("W")) x++;
    }

    public String scan() {
        if ((x + y) % 4 != 0) {
            return "DANGER";
        } else {
            return "SAFE";
        }
    }

    public void teleport() {
        x = 0;
        y = 0;
    }

    public Position getPosition() {
        return new Position(x, y);
    }

    public void executeInternalRoutine() {
        // Ne modifie ni position, ni direction, ni scan
    }

    private int indexOf(String[] array, String value) {
        for (int i = 0; i < array.length; i++) {
            if (array[i].equals(value)) {
                return i;
            }
        }
        return -1;
    }
}
