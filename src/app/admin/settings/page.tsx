'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';

interface StoreSettingsState {
  brand: { name: string; tagline: string; logoUrl: string };
  contact: { email: string; phone: string; whatsapp: string; studioAddress: string };
  shipping: {
    freeShippingThreshold: number;
    flatRate: number;
    expressRate: number;
    estimatedDispatchDays: string;
  };
  tax: { gstIncluded: boolean; defaultGstRate: number; gstin: string };
  payments: { razorpayEnabled: boolean; codEnabled: boolean; codFeeInr: number };
  social: { instagram: string; youtube: string; pinterest: string };
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettingsState | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) setSettings(data.settings);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      const json = await res.json();
      setMessage(res.ok ? 'Store settings saved.' : json.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  if (!settings) {
    return <div className="text-sm text-[#5C5A55]">Loading settings...</div>;
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#141413]">Store Settings</h1>
          <p className="text-sm text-[#5C5A55]">
            Configure brand identity, studio contact, Indian shipping, GST, Razorpay/COD, and social links.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-[#141413] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2C2B29] disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-[#E6E0D4] bg-white px-4 py-3 text-sm text-[#141413]">
          {message}
        </div>
      )}

      {/* Brand & Logo */}
      <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#141413]">Store Identity</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Store Name
            </label>
            <input
              value={settings.brand.name}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  brand: { ...settings.brand, name: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Tagline
            </label>
            <input
              value={settings.brand.tagline}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  brand: { ...settings.brand, tagline: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Logo URL
            </label>
            <input
              value={settings.brand.logoUrl ?? ''}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  brand: { ...settings.brand, logoUrl: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#141413]">Contact &amp; Studio</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Support Email
            </label>
            <input
              type="email"
              value={settings.contact.email}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, email: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Support Phone
            </label>
            <input
              value={settings.contact.phone}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, phone: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              WhatsApp Concierge
            </label>
            <input
              value={settings.contact.whatsapp}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, whatsapp: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5A55] mb-1">
              Studio Address
            </label>
            <input
              value={settings.contact.studioAddress}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  contact: { ...settings.contact, studioAddress: e.target.value },
                })
              }
              className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Shipping & Tax */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#141413]">Shipping (INR)</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Free Above (INR)
              </label>
              <input
                type="number"
                value={settings.shipping.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      freeShippingThreshold: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Standard Rate (INR)
              </label>
              <input
                type="number"
                value={settings.shipping.flatRate}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      flatRate: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Express Rate (INR)
              </label>
              <input
                type="number"
                value={settings.shipping.expressRate}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      expressRate: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Dispatch Window
              </label>
              <input
                value={settings.shipping.estimatedDispatchDays}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shipping: {
                      ...settings.shipping,
                      estimatedDispatchDays: e.target.value,
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
          <h2 className="text-base font-bold text-[#141413]">
            GST &amp; Payment Gateways
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                Default GST (%)
              </label>
              <input
                type="number"
                value={settings.tax.defaultGstRate}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    tax: {
                      ...settings.tax,
                      defaultGstRate: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C5A55] mb-1">
                COD Fee (INR)
              </label>
              <input
                type="number"
                value={settings.payments.codFeeInr}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: {
                      ...settings.payments,
                      codFeeInr: Number(e.target.value),
                    },
                  })
                }
                className="w-full rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-5 pt-1 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.payments.razorpayEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: {
                      ...settings.payments,
                      razorpayEnabled: e.target.checked,
                    },
                  })
                }
              />
              Razorpay (UPI / Cards / Netbanking)
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.payments.codEnabled}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    payments: {
                      ...settings.payments,
                      codEnabled: e.target.checked,
                    },
                  })
                }
              />
              Cash on Delivery (COD)
            </label>
          </div>
        </section>
      </div>

      {/* Social Links */}
      <section className="rounded-xl border border-[#E6E0D4] bg-white p-6 space-y-4">
        <h2 className="text-base font-bold text-[#141413]">Social Channels</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input
            value={settings.social.instagram}
            onChange={(e) =>
              setSettings({
                ...settings,
                social: { ...settings.social, instagram: e.target.value },
              })
            }
            placeholder="Instagram URL"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
          />
          <input
            value={settings.social.youtube}
            onChange={(e) =>
              setSettings({
                ...settings,
                social: { ...settings.social, youtube: e.target.value },
              })
            }
            placeholder="YouTube URL"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
          />
          <input
            value={settings.social.pinterest}
            onChange={(e) =>
              setSettings({
                ...settings,
                social: { ...settings.social, pinterest: e.target.value },
              })
            }
            placeholder="Pinterest URL"
            className="rounded-lg border border-[#E6E0D4] px-3 py-2 text-sm"
          />
        </div>
      </section>
    </form>
  );
}
