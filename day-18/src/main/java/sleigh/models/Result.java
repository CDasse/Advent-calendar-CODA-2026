package sleigh.models;

import java.util.function.Function;

public class Result<E, S> {
    private final E error;
    private final S value;

    private Result(E error, S value) {
        this.error = error;
        this.value = value;
    }

    public static <E, S> Result<E, S> success(S value) {
        return new Result<>(null, value);
    }

    public static <E, S> Result<E, S> error(E error) {
        return new Result<>(error, null);
    }

    public boolean isSuccess() {
        return error == null;
    }

    public E getError() {
        return error;
    }

    public S getValue() {
        return value;
    }

    public <R> Result<E, R> andThen(Function<S, Result<E, R>> nextStep) {
        if (!isSuccess()) {
            return Result.error(this.error);
        }
        return nextStep.apply(this.value);
    }
}