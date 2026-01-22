import { wait } from "../wait";
import { FIFO } from "./FIFO";

const fifo = new FIFO<[string, string]>();
console.log(fifo);
let c = 0;

setInterval(() => {
  fifo(new Date().toISOString(), c++);
}, 100);

(async () => {
  for await (const [event, file] of fifo) {
    console.log([event, file], `fifo.length = ${fifo.size()}`);
    await wait(1000);
  }
})();

// import ff from "tjs:ffi";

// console.log("asdasd");
// let c = 0;

// const asd = {
//   next: function () {
//     return {
//       value: [new Date().toISOString, c++],
//       done: false,
//     };
//   },
//   [Symbol.asyncIterator]: () => {
//     console.log("qqqqqqqqqqqqqqq");
//     return asd;
//   },
// };

// for await (const [event, file] of asd) {
//   console.log([event, file]);
// }
