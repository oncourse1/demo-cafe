export type Category = { id: string; name: string; emoji: string; order: number }
export type Product = {
  id: string
  categoryId: string
  name: string
  price: number
  desc: string
  emoji: string
  img: string
  available: boolean
}
export type Settings = { cafeName: string; slogan: string; currency: string; whatsapp: string }
export type DB = { categories: Category[]; products: Product[]; settings: Settings }

export const defaultData: DB = {
  settings: {
    cafeName: 'CoffeeCo.',
    slogan: 'قهوة تُحمَّص بحب',
    currency: 'ل.س',
    whatsapp: '',
  },
  categories: [
    { id: 'cat-coffee', name: 'قهوة', emoji: '☕', order: 0 },
    { id: 'cat-dessert', name: 'حلويات', emoji: '🍰', order: 1 },
  ],
  products: [
    { id: 'p1', categoryId: 'cat-coffee', name: 'إسبريسو', price: 5000, desc: 'شوت مركّز بنكهة غنية', emoji: '☕', img: '', available: true },
    { id: 'p2', categoryId: 'cat-coffee', name: 'لاتيه', price: 9000, desc: 'إسبريسو مع حليب مبخّر', emoji: '🥛', img: '', available: true },
    { id: 'p3', categoryId: 'cat-coffee', name: 'كابتشينو', price: 9000, desc: 'إسبريسو ورغوة متساويتان', emoji: '☕', img: '', available: true },
    { id: 'p4', categoryId: 'cat-coffee', name: 'موكا', price: 10000, desc: 'قهوة مع شوكولاتة وحليب', emoji: '🍫', img: '', available: true },
    { id: 'p5', categoryId: 'cat-coffee', name: 'قهوة تركية', price: 4000, desc: 'تُطهى على الرمل', emoji: '🫖', img: '', available: true },
    { id: 'p6', categoryId: 'cat-coffee', name: 'آيس لاتيه', price: 8000, desc: 'بارد ومثلج', emoji: '🧊', img: '', available: true },
    { id: 'p7', categoryId: 'cat-dessert', name: 'كوكيز', price: 3000, desc: 'مقرمش مع رقائق شوكولاتة', emoji: '🍪', img: '', available: true },
    { id: 'p8', categoryId: 'cat-dessert', name: 'تشيز كيك', price: 8000, desc: 'تركيبة كريمية بالفراولة', emoji: '🍰', img: '', available: true },
    { id: 'p9', categoryId: 'cat-dessert', name: 'كيكة الشوكولاتة', price: 7000, desc: 'طبقات من الشوكولاتة الداكنة', emoji: '🧁', img: '', available: true },
    { id: 'p10', categoryId: 'cat-dessert', name: 'براوني', price: 5000, desc: 'دافئ ومبلل داخله', emoji: '🍫', img: '', available: true },
  ],
}
