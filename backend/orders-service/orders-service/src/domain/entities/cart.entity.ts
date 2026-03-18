export class CartItem {
  constructor(
    public readonly productId: string,
    public quantity: number,
    public readonly price: number,
  ) {}
}

export class Cart {
  constructor(
    public readonly userId: string,
    public items: CartItem[] = [],
  ) {}
}

