import { Github, Linkedin, Mail } from "lucide-react";
import React from "react";
import { XIcon } from "~/components/icons/x";
import { BrutalButton } from "~/components/ui/brutal-button";

const socials = [
  { name: "GitHub", href: "https://github.com/EsinShadrach", icon: Github },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/shadrach-rafe-esin-163125271",
    icon: Linkedin,
  },
  { name: "X", href: "https://x.com/rsty_rafe", icon: XIcon },
  { name: "Email", href: "mailto:rafeesin@gmail.com", icon: Mail },
];

/** One cell per column: two across on phones, four from md up. */
export default function SocialButtons({ dark }: { dark?: boolean }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4">
      {socials.map((social) => (
        <BrutalButton
          key={social.name}
          href={social.href}
          label={social.name}
          icon={social.icon}
          dark={dark}
          external
        />
      ))}
    </div>
  );
}
