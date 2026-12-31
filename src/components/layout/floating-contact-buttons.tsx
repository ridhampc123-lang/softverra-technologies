"use client"

import Link from "next/link"
import { useMemo } from "react"
import { motion } from "framer-motion"
import { PhoneIcon, MailIcon, MessageCircleIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { navigationConfig } from "@/config/navigation"
import { siteConfig } from "@/config/site"
import { usePublicSiteSettingsQuery } from "@/hooks/use-api-queries"
import { cn } from "@/lib/utils"

function FloatingContactButtons() {
  const { data: siteSettings } = usePublicSiteSettingsQuery()
  const contactPhone = siteSettings?.contactPhone || navigationConfig.contact.phone
  const contactEmail = siteSettings?.contactEmail || navigationConfig.contact.email
  const whatsappMessage = siteSettings?.whatsappMessage || siteConfig.whatsappMessage

  const phoneHref = useMemo(() => `tel:${contactPhone.replace(/[^\d+]/g, "")}`, [contactPhone])
  const waHref = useMemo(() => {
    const digits = contactPhone.replace(/[^\d]/g, "")
    const text = encodeURIComponent(whatsappMessage)
    return `https://wa.me/${digits}?text=${text}`
  }, [contactPhone, whatsappMessage])

  return (
    <div className="fixed right-4 bottom-20 z-[64] hidden flex-col gap-2 lg:flex">
      <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.24 }}>
        <Link href={waHref} target="_blank" rel="noreferrer" aria-label="Open WhatsApp chat" className={cn(buttonVariants({ variant: "secondary", size: "icon" }), "shadow-floating")}>
          <MessageCircleIcon className="size-4" aria-hidden="true" />
        </Link>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
        <a href={phoneHref} aria-label="Call Softverra Technologies" className={cn(buttonVariants({ variant: "outline", size: "icon" }), "shadow-soft")}>
          <PhoneIcon className="size-4" aria-hidden="true" />
        </a>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.36 }}>
        <a href={`mailto:${contactEmail}`} aria-label="Email Softverra Technologies" className={cn(buttonVariants({ variant: "ghost", size: "icon" }), "bg-card dark:bg-slate-900 border border-border shadow-soft")}>
          <MailIcon className="size-4" aria-hidden="true" />
        </a>
      </motion.div>
    </div>
  )
}

export { FloatingContactButtons }
