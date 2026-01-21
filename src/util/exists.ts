export const fileExists = async (path: string) => {
  try {
    await tjs.stat(path);
    return true;
  } catch {
    return false;
  }
};
