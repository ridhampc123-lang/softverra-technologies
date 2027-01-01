"use client";

import React, { useState, useEffect } from "react";
import { Save, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { useAdminSiteSettingsQuery, useUpdateAdminSiteSettingsMutation } from "@/hooks/use-api-queries";

export default function SiteSettingsCMSPage() {
  const { data: remoteSettings, isLoading, isError, error } = useAdminSiteSettingsQuery();
  const updateSettingsMutation = useUpdateAdminSiteSettingsMutation();

  const [saved, setSaved] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [settings, setSettings] = useState({
    siteName: "",
    tagline: "",
    contactEmail: "",
    contactPhone: "",
    whatsappMessage: "",
    address: "",
    socialLinks: {
      linkedin: "",
      github: "",
      twitter: "",
      instagram: "",
    },
    footer: {
      description: "",
      studioBadge: "",
      studioSubtext: "",
      newsletterTitle: "",
      newsletterDescription: "",
      brandWatermark: "",
      copyrightText: "",
    },
    mobileSidebar: {
      eyebrow: "",
      title: "",
      connectLabel: "",
      primaryCtaLabel: "",
      primaryCtaHref: "",
      secondaryCtaLabel: "",
      secondaryCtaHref: "",
    },
    seoTitle: "",
    seoDescription: "",
    maintenanceMode: false,
    showDirectOfferPortalLink: false,
    showPostSubmitOfferButton: false,
  });

  useEffect(() => {
    if (remoteSettings) {
      setSettings({
        siteName: remoteSettings.siteName || "",
        tagline: remoteSettings.tagline || "",
        contactEmail: remoteSettings.contactEmail || "",
        contactPhone: remoteSettings.contactPhone || "",
        whatsappMessage: remoteSettings.whatsappMessage || "",
        address: remoteSettings.address || "",
        socialLinks: {
          linkedin: remoteSettings.socialLinks?.linkedin || "",
          github: remoteSettings.socialLinks?.github || "",
          twitter: remoteSettings.socialLinks?.twitter || "",
          instagram: remoteSettings.socialLinks?.instagram || "",
        },
        footer: {
          description: remoteSettings.footer?.description || "",
          studioBadge: remoteSettings.footer?.studioBadge || "",
          studioSubtext: remoteSettings.footer?.studioSubtext || "",
          newsletterTitle: remoteSettings.footer?.newsletterTitle || "",
          newsletterDescription: remoteSettings.footer?.newsletterDescription || "",
          brandWatermark: remoteSettings.footer?.brandWatermark || "",
          copyrightText: remoteSettings.footer?.copyrightText || "",
        },
        mobileSidebar: {
          eyebrow: remoteSettings.mobileSidebar?.eyebrow || "",
          title: remoteSettings.mobileSidebar?.title || "",
          connectLabel: remoteSettings.mobileSidebar?.connectLabel || "",
          primaryCtaLabel: remoteSettings.mobileSidebar?.primaryCtaLabel || "",
          primaryCtaHref: remoteSettings.mobileSidebar?.primaryCtaHref || "",
          secondaryCtaLabel: remoteSettings.mobileSidebar?.secondaryCtaLabel || "",
          secondaryCtaHref: remoteSettings.mobileSidebar?.secondaryCtaHref || "",
        },
        seoTitle: remoteSettings.seoTitle || "",
        seoDescription: remoteSettings.seoDescription || "",
        maintenanceMode: !!remoteSettings.maintenanceMode,
        showDirectOfferPortalLink: Boolean(
          remoteSettings.showDirectOfferPortalLink ?? remoteSettings.showInternshipOfferButton
        ),
        showPostSubmitOfferButton: Boolean(
          remoteSettings.showPostSubmitOfferButton ?? remoteSettings.showInternshipOfferButton
        ),
      });
    }
  }, [remoteSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSaved(false);

    try {
      await updateSettingsMutation.mutateAsync(settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 4000);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err.message || "Failed to save settings. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-4">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-medium text-slate-500">Loading site settings...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Site Settings & Global Configurations</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Configure site identity, contact information, default SEO metadata, and maintenance mode.</p>
        </div>
      </div>

      {isError && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 flex items-center gap-2 text-xs font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>Notice: Could not load existing settings ({error instanceof Error ? error.message : "Network error"}). You may submit new settings to save.</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800 flex items-center gap-2 text-xs font-semibold">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {saved && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 font-bold text-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>Site settings updated and persisted successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-3xl p-8 shadow-sm space-y-6 text-xs">
        <div className="space-y-4">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">1. Company Identity</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                required
                value={settings.siteName}
                onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Company Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">2. Contact Details</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Primary Email</label>
              <input
                type="email"
                required
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Physical Address</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">WhatsApp Pre-filled Message</label>
            <input
              type="text"
              value={settings.whatsappMessage}
              onChange={(e) => setSettings({ ...settings, whatsappMessage: e.target.value })}
              placeholder="Hello Softverra Technologies! I would like to inquire about your services."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={settings.socialLinks.linkedin}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, linkedin: e.target.value },
                  })
                }
                placeholder="https://www.linkedin.com/company/softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">GitHub URL</label>
              <input
                type="url"
                value={settings.socialLinks.github}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, github: e.target.value },
                  })
                }
                placeholder="https://github.com/softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">X (Twitter) URL</label>
              <input
                type="url"
                value={settings.socialLinks.twitter}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, twitter: e.target.value },
                  })
                }
                placeholder="https://x.com/softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Instagram URL</label>
              <input
                type="url"
                value={settings.socialLinks.instagram}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    socialLinks: { ...settings.socialLinks, instagram: e.target.value },
                  })
                }
                placeholder="https://instagram.com/softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">3. Footer Details (Dynamic)</h2>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Footer About Description</label>
            <textarea
              rows={2}
              value={settings.footer.description}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  footer: { ...settings.footer, description: e.target.value },
                })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Studio Badge Label</label>
              <input
                type="text"
                value={settings.footer.studioBadge}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, studioBadge: e.target.value },
                  })
                }
                placeholder="Studio"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Studio Subtext</label>
              <input
                type="text"
                value={settings.footer.studioSubtext}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, studioSubtext: e.target.value },
                  })
                }
                placeholder="Available worldwide"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Newsletter Heading</label>
              <input
                type="text"
                value={settings.footer.newsletterTitle}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, newsletterTitle: e.target.value },
                  })
                }
                placeholder="Newsletter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Newsletter Description</label>
              <input
                type="text"
                value={settings.footer.newsletterDescription}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, newsletterDescription: e.target.value },
                  })
                }
                placeholder="Monthly product insights and technical notes."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Footer Brand Watermark</label>
              <input
                type="text"
                value={settings.footer.brandWatermark}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, brandWatermark: e.target.value },
                  })
                }
                placeholder="Softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Copyright Suffix</label>
              <input
                type="text"
                value={settings.footer.copyrightText}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    footer: { ...settings.footer, copyrightText: e.target.value },
                  })
                }
                placeholder="All rights reserved."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">4. Mobile Sidebar Details (Dynamic)</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sidebar Eyebrow</label>
              <input
                type="text"
                value={settings.mobileSidebar.eyebrow}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, eyebrow: e.target.value },
                  })
                }
                placeholder="Navigation"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sidebar Heading</label>
              <input
                type="text"
                value={settings.mobileSidebar.title}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, title: e.target.value },
                  })
                }
                placeholder="Explore Softverra"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Connect Box Title</label>
              <input
                type="text"
                value={settings.mobileSidebar.connectLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, connectLabel: e.target.value },
                  })
                }
                placeholder="Connect"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Primary CTA Label</label>
              <input
                type="text"
                value={settings.mobileSidebar.primaryCtaLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, primaryCtaLabel: e.target.value },
                  })
                }
                placeholder="Book consultation"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Primary CTA Link</label>
              <input
                type="text"
                value={settings.mobileSidebar.primaryCtaHref}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, primaryCtaHref: e.target.value },
                  })
                }
                placeholder="/book-consultation"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Secondary CTA Label</label>
              <input
                type="text"
                value={settings.mobileSidebar.secondaryCtaLabel}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, secondaryCtaLabel: e.target.value },
                  })
                }
                placeholder="Contact sales"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Secondary CTA Link</label>
              <input
                type="text"
                value={settings.mobileSidebar.secondaryCtaHref}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    mobileSidebar: { ...settings.mobileSidebar, secondaryCtaHref: e.target.value },
                  })
                }
                placeholder="/contact"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">5. Default SEO Metadata</h2>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Default Title Tag</label>
            <input
              type="text"
              value={settings.seoTitle}
              onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Default Meta Description</label>
            <textarea
              rows={3}
              value={settings.seoDescription}
              onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:bg-white dark:focus:bg-slate-950 focus:border-blue-500 outline-none"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">6. System Controls</h2>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Maintenance Mode</span>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">When active, display a maintenance notice to standard visitors while allowing administrators to log in.</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showDirectOfferPortalLink}
              onChange={(e) => setSettings({ ...settings, showDirectOfferPortalLink: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Show Direct Offer Letter Portal Link (Inside Popup)</span>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">When enabled, displays the Direct Offer Letter Portal link inside the internship application popup.</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.showPostSubmitOfferButton}
              onChange={(e) => setSettings({ ...settings, showPostSubmitOfferButton: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
            />
            <div>
              <span className="font-bold text-slate-800 dark:text-slate-200">Show Instant Offer Letter Button (After Submit)</span>
              <p className="text-slate-500 dark:text-slate-400 text-[11px]">When enabled, displays the Get Instant Offer Letter button after submitting an internship application.</p>
            </div>
          </label>
        </div>

        <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end">
          <button
            type="submit"
            disabled={updateSettingsMutation.isPending}
            className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:bg-slate-400 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center gap-2 transition-all cursor-pointer"
          >
            {updateSettingsMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
