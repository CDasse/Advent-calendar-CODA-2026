package sleigh.dependencies;

import sleigh.models.Gift;
import sleigh.models.Result;
import java.util.HashMap;

public class Inventory extends HashMap<String, Gift> {

    public Result<String, Gift> pickUpGift(String barCode) {
        Gift gift = this.getOrDefault(barCode, null);

        if (gift == null) {
            return Result.error("Missing gift: The gift has probably been misplaced by the elves!");
        }

        return Result.success(gift);
    }
}