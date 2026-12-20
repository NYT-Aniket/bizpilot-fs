import { Wallet, FileText, Package, MessageCircle, Sparkles, Activity, Mail } from 'lucide-react';
export const typeIcons = { payment: Wallet, invoice: FileText, purchase: Package, message: MessageCircle, task: Sparkles, email: Mail };
export function iconFor(type) { return typeIcons[type] || Activity; }

