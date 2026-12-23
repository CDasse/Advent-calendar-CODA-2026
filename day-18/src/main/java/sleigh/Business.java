package sleigh;

import sleigh.dependencies.Factory;
import sleigh.dependencies.Inventory;
import sleigh.dependencies.WishList;
import sleigh.models.Child;
import sleigh.models.Gift;
import sleigh.models.Result;
import sleigh.models.Sleigh;

public class Business {
    private final Factory factory;
    private final Inventory inventory;
    private final WishList wishList;

    public Business(Factory factory, Inventory inventory, WishList wishList) {
        this.factory = factory;
        this.inventory = inventory;
        this.wishList = wishList;
    }

    public Sleigh loadGiftsInSleigh(Child... children) {
        Sleigh sleigh = new Sleigh();

        for (Child child : children) {
            Result<String, Gift> result = wishList.identifyGift(child)
                    .andThen(gift -> factory.findManufacturedGift(gift))
                    .andThen(manufacturedGift -> inventory.pickUpGift(manufacturedGift.barCode()));

            if (result.isSuccess()) {
                Gift finalGift = result.getValue();
                sleigh.put(child, "Gift: " + finalGift.name() + " has been loaded!");
            } else {
                sleigh.put(child, result.getError());
            }
        }

        return sleigh;
    }
}