export function uniformIndex(n: number): number {
  if (n <= 0) throw new Error("uniformIndex: n must be positive");
  const max = 0x100000000;
  const limit = max - (max % n);
  const buf = new Uint32Array(1);
  while (true) {
    crypto.getRandomValues(buf);
    const x = buf[0];
    if (x < limit) return x % n;
  }
}
