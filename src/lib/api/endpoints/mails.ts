import type { Api } from "@/lib/api/http";

export const sendContactForm = (api: Api, contact_form: { name: string; email: string; message: string }) =>
  api.post<{ message: string }>("/mails/contact_form", { contact_form });
