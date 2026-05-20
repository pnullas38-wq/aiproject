export const WHATSAPP_CONTACTS = [
  { id: 'ullas', name: 'Ullas', phone: '919876543210', avatar: 'U' },
  { id: 'aryan', name: 'Aryan', phone: '919876543211', avatar: 'A' },
  { id: 'akshata', name: 'Akshata', phone: '919876543212', avatar: 'K' },
  { id: 'ganesh', name: 'Ganesh', phone: '919876543213', avatar: 'G' },
];

export const getWhatsAppLink = (phone, message = '') => {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${phone}${message ? `?text=${encoded}` : ''}`;
};
