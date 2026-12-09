package workshop;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WorkshopTest {
    private static final String TIKO = "Tiko";
    private static final String LUMA = "Luma";
    private static final String BRUM = "Brum";

    private Workshop workshop;

    @BeforeEach
    void setUp() {
        this.workshop = new Workshop();
    }

    @Test
    void timeline_should_contain_all_business_events() {
        workshop.login(TIKO);
        workshop.assemble(TIKO, 1, "train");
        workshop.login(LUMA);
        workshop.packageToys(LUMA, 3, "poupées");
        workshop.login(BRUM);
        workshop.repair(BRUM, "traîneau");
        workshop.logout(TIKO);

        assertEquals(7, workshop.events().size());
    }

    @Test
    void timeline_should_be_readable_for_humans() {
        workshop.login(TIKO);
        workshop.assemble(TIKO, 1, "train");
        workshop.logout(TIKO);

        var lines = workshop.events()
                .stream()
                .map(Object::toString)
                .toList();

        assertTrue(lines.get(0).contains("Tiko s’est connecté"));
        assertTrue(lines.get(1).contains("Tiko a assemblé 1 train"));
        assertTrue(lines.get(2).contains("Tiko s’est déconnecté"));
    }

    @Test
    void timeline_should_respect_events_order() throws InterruptedException {
        workshop.login(TIKO);
        Thread.sleep(1000);
        workshop.assemble(TIKO, 1, "train");
        Thread.sleep(1000);
        workshop.logout(TIKO);

        var lines = workshop.events();

        assertTrue(lines.get(0).timestamp().isBefore(lines.get(2).timestamp()));
    }
}
