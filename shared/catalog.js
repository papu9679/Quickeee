const styles = [
  ['Nike', 'Dunk Low Retro', 'Royal Blue', 'Lifestyle', 4499, 5999, 'New'],
  ['New Balance', '530', 'Silver Grey', 'Running', 5599, 7999, 'Bestseller'],
  ['Adidas', 'Campus 00s', 'Forest Green', 'Lifestyle', 3999, 4999, ''],
  ['ASICS', 'GEL-1130', 'Clay Orange', 'Running', 4799, 7999, 'New'],
  ['Nike', 'Air Jordan 1 High', 'Black & White', 'High tops', 6299, 8999, 'Bestseller'],
  ['Puma', 'Palermo', 'Petal Pink', 'Lifestyle', 2399, 3999, 'New'],
  ['Nike', 'Air Force 1', 'Ivory', 'Lifestyle', 3599, 5999, ''],
  ['Salomon', 'XT-6', 'Graphite', 'Running', 7499, 9999, ''],
  ['Onitsuka Tiger', 'Mexico 66', 'Sun Yellow', 'Lifestyle', 3199, 3999, 'New'],
  ['New Balance', '574 Core', 'Navy', 'Running', 2799, 3999, ''],
  ['Converse', 'Chuck Taylor All Star', 'Cherry Red', 'High tops', 899, 1499, ''],
  ['Adidas', 'Samba OG', 'Cloud White', 'Lifestyle', 3499, 4999, 'Bestseller'],
]
export const products = styles.map(([brand, name, color, category, price, mrp, badge], index) => ({
  id: index + 1,
  brand,
  name,
  color,
  category,
  price,
  mrp,
  badge,
  sizes: index % 3 === 1 ? [5, 6, 7, 8, 9, 10] : [6, 7, 8, 9, 10, 11],
}))

export const coupons = [
  { code: 'FIRSTSTEP', title: '₹100 off your bag', min: 799, flat: 100, expiry: '2030-03-31' },
  { code: 'LACEUP', title: 'Save 10%', min: 1499, percent: 10, cap: 350, expiry: '2030-04-30' },
  { code: 'KICKS15', title: 'Get 15% off', min: 2999, percent: 15, cap: 800, expiry: '2030-06-30' },
  { code: 'SOLE500', title: 'Flat ₹500 off', min: 3999, flat: 500, expiry: '2030-05-31' },
  {
    code: 'FRESH20',
    title: 'Get 20% off',
    min: 5999,
    percent: 20,
    cap: 1500,
    expiry: '2030-06-30',
  },
  { code: 'DOUBLEUP', title: 'Flat ₹2,000 off', min: 9999, flat: 2000, expiry: '2030-07-31' },
]
