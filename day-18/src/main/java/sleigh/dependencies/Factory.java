package sleigh.dependencies;

import sleigh.models.Gift;
import sleigh.models.ManufacturedGift;
import sleigh.models.Result;
import java.util.HashMap;

public class Factory extends HashMap<Gift, ManufacturedGift> {

    public Result<String, ManufacturedGift> findManufacturedGift(Gift gift) {
        ManufacturedGift manufacturedGift = this.getOrDefault(gift, null);

        if (manufacturedGift == null) {
            return Result.error("Missing gift: Gift wasn't manufactured!");
        }

        return Result.success(manufacturedGift);
    }
}