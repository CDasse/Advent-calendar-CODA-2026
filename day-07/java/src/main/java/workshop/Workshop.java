package workshop;

import workshop.event.*;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static java.time.LocalDateTime.now;
import static workshop.TimeFormatter.c;

public class Workshop {
    private final List<WorkshopEvent> events = new ArrayList<>();

    public void login(String elf) {
        events.add(new LoginEvent(now(c), elf));
    }

    public void logout(String elf) {
        events.add(new LogoutEvent(now(c), elf));
    }

    public void assemble(String elf, int quantity, String toy) {
        events.add(new AssemblyEvent(now(c), elf, quantity, toy));
    }

    public void packageToys(String elf, int quantity, String toy) {
        events.add(new PackagingEvent(now(c), elf, quantity, toy));
    }

    public void repair(String elf, String object) {
        events.add(new RepairEvent(now(c), elf, object));
    }

    public List<WorkshopEvent> events() {
        return Collections.unmodifiableList(events);
    }
}
