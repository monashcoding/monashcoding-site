"use client";


import { motion, type Variants } from "framer-motion";
import type { ContactPageData, SocialLink } from "@/lib/sanity/types";

import { RibbonAwareSection } from "@/components/RibbonAwareSection";
import ContactForm from "@/components/contact/ContactForm";
import { SocialTiltCard } from "@/components/home/CommunitySection";

// Fallback data
const defaultSocialLinks: SocialLink[] = [
  { _key: "1", platform: "instagram", url: "https://instagram.com/monashcoding" },
  { _key: "2", platform: "linkedin", url: "https://linkedin.com/company/monashcoding" },
  { _key: "3", platform: "github", url: "https://github.com/monashcoding" },
  { _key: "4", platform: "youtube", url: "https://www.youtube.com/@MonashAssociationofCoding" },
  { _key: "5", platform: "tiktok", url: "https://www.tiktok.com/@monashcoding" },
  { _key: "6", platform: "facebook", url: "https://www.facebook.com/monashcoding/" },
];

interface ContactPageClientProps {
  data: ContactPageData | null;
  socialLinks: SocialLink[] | null;
}


export default function ContactPageClient({ data, socialLinks: socialLinksProp }: ContactPageClientProps) {
  // Use Sanity data or fallbacks
  const pageTitle = data?.pageTitle || "Get in Touch";
  const pageSubtitle = data?.pageSubtitle || "Have a question or want to collaborate? We'd love to hear from you.";
  const socialLinks = socialLinksProp || defaultSocialLinks;

  // Motion variants for the heading animation
  const headingAnimations: Variants = {
    hidden: {}, // No animation for the container itself, but it will control the stagger of its children
    visible: {  // Stagger the animation of child elements (words/characters)
      transition: {
        staggerChildren: 0.06,
      },
    },
  };

  // Motion variants for words/characters
  const wordOrCharAnimations: Variants = {
    hidden: { 
      opacity: 0, 
      y: 20, 
      rotateX: 45 
    },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: { 
        type: "spring",
        damping: 6.7,   // Resistance (lower = more bouncy)
        stiffness: 100 // Speed of the spring
      },
    }

  };


  return (
    <main className="flex flex-col">

        {/* Section 1 - Title */}
        <RibbonAwareSection
          backgroundClassName="bg-background"
          className="w-full pt-28 pb-12 px-6 md:px-16"
          as="div"
        >
          <div className="mx-auto max-w-4xl">
            <motion.div
              className="w-full bg-gold-700 flex items-center justify-center py-8 rounded-xl"
              initial={{ opacity: 0, y: -50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <motion.h1
                variants={headingAnimations}
                initial="hidden"
                animate="visible"
                className="text-[clamp(2.5rem,4vw,8rem)] font-extrabold"
              >
                {Array.from(pageTitle).map((char, i) => (
                  <motion.span
                    key={i}
                    variants={wordOrCharAnimations}
                    className="inline-block whitespace-pre text-background"
                    >
                    {char}
                  </motion.span>
                ))}
              </motion.h1>
            </motion.div>
          </div>
        </RibbonAwareSection>

        {/* Section 2 - Form */}
        <RibbonAwareSection
          backgroundClassName="bg-blue"
          className="w-full py-16 px-6 md:px-16"
          as="div"
        >
          <div className="mx-auto max-w-4xl">
            <ContactForm/>
          </div>
        </RibbonAwareSection>

        {/* Section 3 - Socials */}
        <RibbonAwareSection
          backgroundClassName="bg-background"
          className="flex flex-col justify-center items-center pt-12 pb-24 gap-6"
          as="div"
        >
          <motion.div className="text-base font-semibold text-white text-[clamp(2rem,3vw,6rem)]">
            Talk to us
          </motion.div>

          <div className="w-full px-[5vw]">
            <div className="mx-auto max-w-310 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {socialLinks.map((link, index) => (
                <SocialTiltCard
                  key={link._key}
                  platform={link.platform}
                  url={link.url}
                  description={link.description}
                  isPlaceholder={false}
                  index={index}
                />
              ))}
            </div>
          </div>
        </RibbonAwareSection>
    </main>
      
  );
}


