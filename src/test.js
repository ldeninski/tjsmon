function touch(v) {
  v;
}

async function task1() {
  await new Promise((r) => setTimeout(r, 10));
  console.log("1");
}

async function task2() {
  await new Promise((r) => setTimeout(r, 10));
  console.log("2");
}

async function brokenTask() {
  await new Promise((r) => {
    touch(r);
  });
  await new Promise((r) => {
    setInterval(() => {
      // touch(r);
    }, 100000);
    // r();
  });
  console.log("brokenTask");
}

function main() {
  brokenTask();
  task1();
  task2();
  console.log("e");
}

main();
