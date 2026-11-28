
export class UnionFind {
  private parent: number[]

  constructor(n: number) {
    this.parent = []
    for (let i = 0; i < n; i++) {
      this.parent.push(i);
    }
  }

  find(x: number): number {
    if (this.parent[x] !== x) {
      return this.find(this.parent[x]!)
    } else {
      return x
    }
  }
  
  union(x: number, y: number): void {
    this.parent[this.find(y)] = this.find(x);
  }
}


