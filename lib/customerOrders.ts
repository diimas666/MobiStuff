/**
 * Замовлення, які можна показати власнику номера.
 * Дроп-замовлення бачить дропшипер, а не отримувач: у ньому наші ціни, які клієнту дропшипера показувати не можна.
 */
export function customerOrdersFilter(phone: string) {
  const variants = [phone, phone.replace(/^\+/, '')];
  return {
    $or: [{ phone: { $in: variants }, 'partner.type': { $ne: 'drop' } }, { 'partner.sellerPhone': { $in: variants } }],
  };
}
