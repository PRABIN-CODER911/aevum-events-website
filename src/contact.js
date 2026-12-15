// Official AEVUM Events & Productions contact details.
// Single source of truth used by the navigation, hero, footer and Contact page.

export const CONTACT = {
  phone: "+91 8594977968",
  phoneHref: "tel:+918594977968",
  whatsapp: "918594977968",
  whatsappHref: "https://wa.me/918594977968",
  email: "aevumevents7@gmail.com",
  instagram: "theaevum.events",
  location: "Berhampur, Odisha, India",
};

export const INSTAGRAM_HREF = `https://www.instagram.com/${CONTACT.instagram}/`;

export const WHATSAPP_ENQUIRY_URL = `${CONTACT.whatsappHref}?text=${encodeURIComponent(
  "Hello AEVUM Events & Productions, I would like to enquire about an event."
)}`;
