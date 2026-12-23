package sleigh.dependencies;

import sleigh.models.Child;
import sleigh.models.Gift;
import sleigh.models.Result;
import java.util.HashMap;

public class WishList extends HashMap<Child, Gift> {

    public Result<String, Gift> identifyGift(Child child) {
        Gift gift = this.getOrDefault(child, null);

        if (gift == null) {
            return Result.error("Missing gift: Child wasn't nice this year!");
        }

        return Result.success(gift);
    }
}