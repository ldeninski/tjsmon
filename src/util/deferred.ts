type ResolveType<T> = (result: T) => void;
type RejectType<T> = (error: Error | T) => void;

enum DEFERRED_STATUS {
  pending,
  resolved,
  rejected,
}
export interface IDeferred<T, TRejection = Error> extends Promise<T> {
  resolve: ResolveType<T>;
  reject: RejectType<TRejection>;
  result: T | Error | TRejection;
  status: DEFERRED_STATUS;
}

export const createDeferred = <T, TRejection = Error>(
  createResolvedWith?: T
) => {
  let resolve: ResolveType<T>, reject: RejectType<TRejection>;
  const promise: IDeferred<T, TRejection> = new Promise<T>(
    (promiseResolve, promiseReject) => {
      resolve = (result: T) => {
        promise.result = result;
        promise.status = DEFERRED_STATUS.resolved;

        promiseResolve(result);
      };
      reject = (error: Error | TRejection) => {
        promise.result = error;
        promise.status = DEFERRED_STATUS.rejected;

        promiseReject(error);
      };

      if (createResolvedWith) promiseResolve(createResolvedWith);
    }
  ) as IDeferred<T, TRejection>;

  promise.resolve = resolve!;
  promise.reject = reject!;
  promise.status = DEFERRED_STATUS.pending;

  return promise;
};
