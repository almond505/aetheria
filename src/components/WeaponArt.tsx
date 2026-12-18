import React, { useId } from 'react';

export interface WeaponArtProps {
  id: string;
  className?: string;
  animated?: boolean;
}

export const WeaponArt: React.FC<WeaponArtProps> = ({
  id,
  className = 'w-16 h-16',
  animated = false,
}) => {
  const uid = useId().replace(/:/g, '');

  const renderArt = () => {
    switch (id) {
      case 'w_seraphina_ssr':
        // Aegis Rail-Blade: Cryo SSR railgun-greatsword hybrid
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`cryo-blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="35%" stopColor="#0284c7" />
                <stop offset="75%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#f0f9ff" />
              </linearGradient>
              <linearGradient id={`cryo-core-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0369a1" />
              </linearGradient>
              <linearGradient id={`silver-trim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f8fafc" />
                <stop offset="50%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>
            {/* Ambient plasma halo */}
            <circle cx="54" cy="46" r="34" fill="#38bdf8" opacity="0.14">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.10;0.28;0.10"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Rail-blade main split prongs */}
            <path
              d="M28 72 L76 16 L84 14 L82 24 L36 78 Z"
              fill={`url(#cryo-blade-${uid})`}
              stroke="#bae6fd"
              strokeWidth="1.2"
            />
            {/* Upper rail fin */}
            <path
              d="M34 58 L70 14 L63 29 L40 58 Z"
              fill={`url(#silver-trim-${uid})`}
              opacity="0.92"
            />
            {/* Central magnetic accelerator channel */}
            <line x1="35" y1="68" x2="77" y2="20" stroke="#e0f2fe" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="42" y1="60" x2="72" y2="26" stroke="#38bdf8" strokeWidth="4.5" strokeOpacity="0.45" strokeLinecap="round" />
            {/* Cryo crystal nodes */}
            <polygon points="48,50 53,45 55,51 50,56" fill="#e0f2fe" />
            <polygon points="60,36 65,31 67,37 62,42" fill="#e0f2fe" />
            {/* Crossguard / Rail capacitor */}
            <path
              d="M22 62 L38 78 L34 83 L17 67 Z"
              fill={`url(#silver-trim-${uid})`}
              stroke="#38bdf8"
              strokeWidth="1"
            />
            <polygon points="27,67 34,64 31,74" fill={`url(#cryo-core-${uid})`} />
            {/* Grip & pommel */}
            <path d="M16 84 L28 72 L32 76 L20 88 Z" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
            <polygon points="12,88 18,82 20,88 14,90" fill="#38bdf8" />
            {/* Floating frost shards */}
            <polygon points="78,34 83,30 81,37" fill="#bae6fd" opacity="0.85" />
            <polygon points="56,18 60,13 61,19" fill="#e0f2fe" opacity="0.8" />
          </g>
        );

      case 'w_akane_ssr':
        // Kagura Plasma Katana: Flame SSR katana with radiant plasma edge
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`flame-edge-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#9f1239" />
                <stop offset="45%" stopColor="#f43f5e" />
                <stop offset="80%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#fef08a" />
              </linearGradient>
              <linearGradient id={`katana-spine-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1e1b2e" />
                <stop offset="60%" stopColor="#4c1d95" />
                <stop offset="100%" stopColor="#881337" />
              </linearGradient>
              <linearGradient id={`gold-tsuba-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>
            <circle cx="54" cy="46" r="34" fill="#fb7185" opacity="0.14">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.10;0.28;0.10"
                  dur="2.2s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Curved katana blade */}
            <path
              d="M27 72 Q52 44 84 12 Q81 24 62 46 Q45 64 31 76 Z"
              fill={`url(#katana-spine-${uid})`}
            />
            {/* Glowing plasma hamon edge */}
            <path
              d="M29 74 Q54 46 84 12 Q78 24 58 46 Q42 64 31 76 Z"
              fill={`url(#flame-edge-${uid})`}
            />
            {/* Kagura energy wave */}
            <path
              d="M36 68 Q58 44 81 18"
              fill="none"
              stroke="#fef08a"
              strokeWidth="1.3"
              strokeOpacity="0.9"
            />
            {/* Ornate gold tsuba */}
            <ellipse
              cx="28"
              cy="72"
              rx="9"
              ry="4.5"
              transform="rotate(-45 28 72)"
              fill={`url(#gold-tsuba-${uid})`}
              stroke="#fef08a"
              strokeWidth="0.8"
            />
            {/* Hilt & crimson wrap */}
            <path d="M14 86 L25 75 L29 79 L18 90 Z" fill="#18181b" stroke="#fb7185" strokeWidth="1" />
            <line x1="17" y1="83" x2="21" y2="87" stroke="#f59e0b" strokeWidth="1.4" />
            <line x1="21" y1="79" x2="25" y2="83" stroke="#f59e0b" strokeWidth="1.4" />
            {/* Floating plasma embers */}
            <circle cx="68" cy="20" r="1.8" fill="#fef08a" />
            <circle cx="77" cy="30" r="1.4" fill="#fb7185" />
            <circle cx="48" cy="38" r="1.5" fill="#fb923c" />
          </g>
        );

      case 'w_celeste_ssr':
        // Luminary Prism Staff: Prism SSR celestial astrolabe staff
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`prism-shaft-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#312e81" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>
              <linearGradient id={`prism-gem-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f0abfc" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#fef08a" />
              </linearGradient>
            </defs>
            <circle cx="66" cy="34" r="28" fill="#c084fc" opacity="0.18">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.12;0.32;0.12"
                  dur="2.6s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Staff shaft */}
            <line x1="16" y1="84" x2="62" y2="38" stroke={`url(#prism-shaft-${uid})`} strokeWidth="4.2" strokeLinecap="round" />
            <line x1="16" y1="84" x2="62" y2="38" stroke="#f5d0fe" strokeWidth="1.1" strokeLinecap="round" />
            {/* Astrolabe rings */}
            <ellipse
              cx="66"
              cy="34"
              rx="18"
              ry="10"
              transform="rotate(-45 66 34)"
              fill="none"
              stroke="#fde047"
              strokeWidth="1.6"
            />
            <ellipse
              cx="66"
              cy="34"
              rx="18"
              ry="10"
              transform="rotate(45 66 34)"
              fill="none"
              stroke="#e879f9"
              strokeWidth="1.4"
              strokeOpacity="0.85"
            />
            {/* Central floating prism crystal */}
            <polygon points="66,18 76,34 66,50 56,34" fill={`url(#prism-gem-${uid})`} stroke="#ffffff" strokeWidth="1" />
            <polygon points="66,22 72,34 66,46 60,34" fill="#ffffff" opacity="0.4" />
            {/* Winged collar */}
            <path d="M52 44 L44 36 L56 40 Z" fill="#fde047" />
            <path d="M56 48 L64 56 L60 44 Z" fill="#fde047" />
            {/* Pommel star */}
            <polygon points="14,86 18,80 20,84 14,86" fill="#fde047" />
            <circle cx="84" cy="20" r="1.5" fill="#fef08a" />
            <circle cx="48" cy="20" r="1.5" fill="#38bdf8" />
          </g>
        );

      case 'w_vespera_ssr':
        // Sovereign Threadblades: Dark-obsidian & crimson-gold stiletto entwined with scarlet threads
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`vespera-blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="45%" stopColor="#9f1239" />
                <stop offset="85%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#fef08a" />
              </linearGradient>
              <linearGradient id={`vespera-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>
            </defs>
            {/* Crimson Dominion Halo */}
            <circle cx="52" cy="48" r="34" fill="#e11d48" opacity="0.16">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.10;0.30;0.10"
                  dur="2.2s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Coiling Scarlet Threads */}
            <path
              d="M18 74 C28 50, 56 64, 68 38 C76 22, 86 20, 88 12"
              fill="none"
              stroke="#fb7185"
              strokeWidth="1.6"
              strokeDasharray="4 3"
              opacity="0.9"
            />
            <path
              d="M24 80 C44 68, 46 38, 72 28 C82 24, 84 18, 90 16"
              fill="none"
              stroke="#fda4af"
              strokeWidth="1.1"
              opacity="0.8"
            />
            {/* Twin Obsidian-Crimson Stiletto Blade */}
            <path
              d="M28 72 L78 14 L86 12 L80 24 L34 78 Z"
              fill={`url(#vespera-blade-${uid})`}
              stroke="#fecdd3"
              strokeWidth="1"
            />
            <line x1="34" y1="69" x2="80" y2="17" stroke="#fff1f2" strokeWidth="1.4" opacity="0.9" />
            {/* Gold Filigree Crossguard Ring */}
            <circle
              cx="30"
              cy="70"
              r="7.5"
              fill="none"
              stroke={`url(#vespera-gold-${uid})`}
              strokeWidth="2.4"
            />
            <circle cx="30" cy="70" r="2.8" fill="#fb7185" />
            {/* Grip & Gold Chain Pommel */}
            <path d="M15 85 L26 74 L30 78 L19 89 Z" fill="#18181b" stroke="#f59e0b" strokeWidth="1" />
            <circle cx="14" cy="86" r="2.5" fill={`url(#vespera-gold-${uid})`} />
            <circle cx="72" cy="40" r="1.6" fill="#fda4af" />
            <circle cx="54" cy="22" r="1.4" fill="#fef08a" />
          </g>
        );

      case 'w_jovian_ssr':
        // Star Sovereign Gauntlets: Royal purple & gold astral knuckles with prism star crest
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`jovian-purple-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="50%" stopColor="#6d28d9" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
              <linearGradient id={`jovian-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#854d0e" />
              </linearGradient>
            </defs>
            {/* Astral Aura */}
            <circle cx="50" cy="50" r="34" fill="#a855f7" opacity="0.16">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.12;0.32;0.12"
                  dur="2.2s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Armored Forearm & Cuff */}
            <path
              d="M20 74 L38 56 L58 70 L38 88 Z"
              fill={`url(#jovian-purple-${uid})`}
              stroke={`url(#jovian-gold-${uid})`}
              strokeWidth="1.5"
            />
            {/* Knuckle Guard & Fist Plate */}
            <path
              d="M36 54 L56 32 L78 46 L58 70 Z"
              fill={`url(#jovian-purple-${uid})`}
              stroke="#e9d5ff"
              strokeWidth="1.3"
            />
            {/* Gold Knuckle Spikes */}
            <polygon points="56,30 64,22 66,34" fill={`url(#jovian-gold-${uid})`} />
            <polygon points="65,36 74,28 74,40" fill={`url(#jovian-gold-${uid})`} />
            <polygon points="73,43 83,37 80,48" fill={`url(#jovian-gold-${uid})`} />
            {/* Sovereign Star Emblem */}
            <polygon
              points="52,44 55,50 61,50 56,54 58,60 52,56 46,60 48,54 43,50 49,50"
              fill={`url(#jovian-gold-${uid})`}
              stroke="#fef9c3"
              strokeWidth="0.7"
            />
            {/* Orbiting Prism Shards */}
            <polygon points="26,34 30,28 33,34 29,39" fill="#d8b4fe" opacity="0.85" />
            <polygon points="76,72 80,66 83,72 79,77" fill="#fde047" opacity="0.85" />
          </g>
        );

      case 'w_kuroha_ssr':
        // Tempest Fang Knuckles: High-voltage cyber claw gauntlets with amber-violet arcs
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`kuroha-volt-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#18181b" />
                <stop offset="50%" stopColor="#6d28d9" />
                <stop offset="100%" stopColor="#c4b5fd" />
              </linearGradient>
              <linearGradient id={`kuroha-claw-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="55%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#7c3aed" />
              </linearGradient>
            </defs>
            <circle cx="52" cy="48" r="34" fill="#8b5cf6" opacity="0.16">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.10;0.30;0.10"
                  dur="1.9s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Gauntlet wrist cuff */}
            <path
              d="M18 76 L36 58 L54 72 L34 88 Z"
              fill={`url(#kuroha-volt-${uid})`}
              stroke="#a78bfa"
              strokeWidth="1.4"
            />
            {/* Knuckle chassis */}
            <path
              d="M34 56 L54 36 L74 50 L54 72 Z"
              fill={`url(#kuroha-volt-${uid})`}
              stroke="#ddd6fe"
              strokeWidth="1.2"
            />
            {/* Twin Lightning Fang Claws */}
            <polygon points="54,36 78,16 66,40" fill={`url(#kuroha-claw-${uid})`} />
            <polygon points="64,44 88,24 72,50" fill={`url(#kuroha-claw-${uid})`} />
            {/* Electric Arc Bolt */}
            <polyline
              points="28,44 38,38 35,48 48,36"
              fill="none"
              stroke="#fde047"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="48" cy="54" r="3.2" fill="#f59e0b" stroke="#fef08a" strokeWidth="1" />
            <circle cx="78" cy="64" r="1.5" fill="#c4b5fd" />
          </g>
        );

      case 'w_rina_ssr':
        // Neon Pulse Tonfas: Sleek twin cyber tonfas with glowing violet-teal conduits
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`rina-body-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="50%" stopColor="#7e22ce" />
                <stop offset="100%" stopColor="#e9d5ff" />
              </linearGradient>
              <linearGradient id={`rina-teal-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#5eead4" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
            <circle cx="52" cy="48" r="34" fill="#a855f7" opacity="0.16">
              {animated && (
                <animate
                  attributeName="opacity"
                  values="0.10;0.28;0.10"
                  dur="2.1s"
                  repeatCount="indefinite"
                />
              )}
            </circle>
            {/* Primary Tonfa Shaft */}
            <path
              d="M22 76 L76 22 L83 29 L29 83 Z"
              fill={`url(#rina-body-${uid})`}
              stroke="#d8b4fe"
              strokeWidth="1.2"
            />
            {/* Side Handle */}
            <path
              d="M36 56 L22 42 L28 36 L42 50 Z"
              fill={`url(#rina-body-${uid})`}
              stroke="#5eead4"
              strokeWidth="1.1"
            />
            {/* Neon Energy Conduit Strip */}
            <line x1="32" y1="74" x2="77" y2="29" stroke={`url(#rina-teal-${uid})`} strokeWidth="2.8" strokeLinecap="round" />
            {/* Emitter Tip & Spark Rings */}
            <polygon points="75,21 88,14 82,28" fill="#5eead4" />
            <circle cx="24" cy="40" r="2.6" fill="#5eead4" />
            <circle cx="64" cy="64" r="1.5" fill="#d8b4fe" />
            <circle cx="44" cy="24" r="1.5" fill="#5eead4" />
          </g>
        );

      case 'w_cryo_sr':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`cryo-sr-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="60%" stopColor="#0ea5e9" />
                <stop offset="100%" stopColor="#e0f2fe" />
              </linearGradient>
            </defs>
            <path d="M24 76 L78 16 L82 22 L30 80 Z" fill={`url(#cryo-sr-${uid})`} stroke="#7dd3fc" strokeWidth="1" />
            <path d="M40 50 L54 28 L46 48 Z" fill="#bae6fd" />
            <path d="M20 68 L32 80 L28 84 L16 72 Z" fill="#94a3b8" />
            <line x1="14" y1="86" x2="24" y2="76" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
            <circle cx="26" cy="74" r="3" fill="#38bdf8" />
          </g>
        );

      case 'w_flame_sr':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`flame-sr-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#27272a" />
                <stop offset="55%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#fde047" />
              </linearGradient>
            </defs>
            <path d="M26 74 L76 16 L84 26 L34 78 Z" fill={`url(#flame-sr-${uid})`} stroke="#fdba74" strokeWidth="1" />
            <path d="M32 68 L68 26" stroke="#fef08a" strokeWidth="1.5" />
            <path d="M20 66 L34 80 L30 84 L16 70 Z" fill="#f59e0b" />
            <line x1="14" y1="86" x2="24" y2="76" stroke="#18181b" strokeWidth="4.2" strokeLinecap="round" />
            <circle cx="27" cy="73" r="3" fill="#fb7185" />
          </g>
        );

      case 'w_prism_sr':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`prism-sr-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b0764" />
                <stop offset="60%" stopColor="#c084fc" />
                <stop offset="100%" stopColor="#f0abfc" />
              </linearGradient>
            </defs>
            <line x1="18" y1="82" x2="64" y2="36" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M52 24 A 18 18 0 1 1 76 48" fill="none" stroke={`url(#prism-sr-${uid})`} strokeWidth="4" strokeLinecap="round" />
            <polygon points="68,20 76,32 68,44 60,32" fill="#e879f9" stroke="#fae8ff" strokeWidth="1" />
            <circle cx="68" cy="32" r="3" fill="#ffffff" />
          </g>
        );

      case 'w_nyx_ssr':
        // Valkyrie Pulse Railgun: Volt SSR sniper railgun
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`volt-rail-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e1b4b" />
                <stop offset="50%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#e0e7ff" />
              </linearGradient>
              <linearGradient id={`volt-coil-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#f0abfc" />
              </linearGradient>
            </defs>
            <circle cx="52" cy="48" r="32" fill="#8b5cf6" opacity="0.16" />
            {/* Main sniper barrel & body */}
            <path
              d="M16 78 L34 60 L78 16 L84 22 L42 66 L26 84 Z"
              fill={`url(#volt-rail-${uid})`}
              stroke="#c4b5fd"
              strokeWidth="1.2"
            />
            {/* Upper scope */}
            <path d="M36 52 L54 34 L58 38 L40 56 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            {/* Glowing pulse coils */}
            <line x1="46" y1="54" x2="76" y2="24" stroke={`url(#volt-coil-${uid})`} strokeWidth="3" strokeLinecap="round" />
            <circle cx="56" cy="44" r="3" fill="#38bdf8" />
            <circle cx="67" cy="33" r="2.6" fill="#f0abfc" />
            {/* Stock */}
            <path d="M12 86 L24 72 L30 78 L18 90 Z" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="1" />
          </g>
        );

      case 'w_volt_sr':
        // Arc Striker Carbine
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`volt-sr-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#312e81" />
                <stop offset="60%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <path d="M22 72 L72 22 L80 28 L30 78 Z" fill={`url(#volt-sr-${uid})`} stroke="#c4b5fd" strokeWidth="1" />
            <path d="M16 80 L28 68 L34 74 L22 86 Z" fill="#1e293b" />
            <line x1="42" y1="56" x2="68" y2="30" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
          </g>
        );

      case 'w_volt_r':
        // Pulse Sidearm Mk.II
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`volt-r-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="65%" stopColor="#7c3aed" />
                <stop offset="100%" stopColor="#ddd6fe" />
              </linearGradient>
            </defs>
            <path d="M28 64 L72 24 L78 30 L36 70 Z" fill={`url(#volt-r-${uid})`} stroke="#a78bfa" strokeWidth="1.1" />
            <path d="M22 78 L30 64 L38 70 L28 84 Z" fill="#0f172a" stroke="#64748b" strokeWidth="0.9" />
            <circle cx="52" cy="48" r="2.2" fill="#38bdf8" />
          </g>
        );

      case 'w_cryo_r':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`cryo-r-blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="45%" stopColor="#475569" />
                <stop offset="80%" stopColor="#7dd3fc" />
                <stop offset="100%" stopColor="#e0f2fe" />
              </linearGradient>
              <linearGradient id={`cryo-r-guard-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#334155" />
              </linearGradient>
            </defs>
            <path
              d="M25 75 L75 18 L80 23 L32 79 Z"
              fill={`url(#cryo-r-blade-${uid})`}
              stroke="#7dd3fc"
              strokeWidth="1.1"
            />
            <line x1="32" y1="69" x2="73" y2="23" stroke="#e0f2fe" strokeWidth="1.2" strokeOpacity="0.8" />
            <path
              d="M21 67 L33 79 L29 83 L17 71 Z"
              fill={`url(#cryo-r-guard-${uid})`}
              stroke="#38bdf8"
              strokeWidth="0.9"
            />
            <line x1="15" y1="85" x2="25" y2="75" stroke="#0f172a" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="26" cy="74" r="2.3" fill="#38bdf8" />
          </g>
        );

      case 'w_flame_r':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`flame-r-blade-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#27272a" />
                <stop offset="45%" stopColor="#71717a" />
                <stop offset="80%" stopColor="#fb923c" />
                <stop offset="100%" stopColor="#fef08a" />
              </linearGradient>
              <linearGradient id={`flame-r-guard-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="100%" stopColor="#9a3412" />
              </linearGradient>
            </defs>
            <path
              d="M25 75 L75 18 L80 25 L32 79 Z"
              fill={`url(#flame-r-blade-${uid})`}
              stroke="#fdba74"
              strokeWidth="1.1"
            />
            <line x1="31" y1="69" x2="73" y2="23" stroke="#fef08a" strokeWidth="1.2" strokeOpacity="0.8" />
            <path
              d="M21 67 L33 79 L29 83 L17 71 Z"
              fill={`url(#flame-r-guard-${uid})`}
              stroke="#fb923c"
              strokeWidth="0.9"
            />
            <line x1="15" y1="85" x2="25" y2="75" stroke="#18181b" strokeWidth="3.8" strokeLinecap="round" />
            <circle cx="26" cy="74" r="2.3" fill="#fb923c" />
          </g>
        );

      case 'w_prism_r':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`prism-r-shaft-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1e293b" />
                <stop offset="60%" stopColor="#64748b" />
                <stop offset="100%" stopColor="#e9d5ff" />
              </linearGradient>
              <linearGradient id={`prism-r-gem-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f5d0fe" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#4c1d95" />
              </linearGradient>
            </defs>
            <line
              x1="17"
              y1="83"
              x2="64"
              y2="36"
              stroke={`url(#prism-r-shaft-${uid})`}
              strokeWidth="3.6"
              strokeLinecap="round"
            />
            <polygon
              points="68,20 77,32 68,44 59,32"
              fill={`url(#prism-r-gem-${uid})`}
              stroke="#f5d0fe"
              strokeWidth="1.1"
            />
            <polygon points="68,23 73,32 68,40 63,32" fill="#ffffff" opacity="0.32" />
            <circle cx="17" cy="83" r="2.4" fill="#c084fc" />
          </g>
        );

      case 'gift_prism':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`gift-box-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f472b6" />
                <stop offset="50%" stopColor="#a855f7" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="32" fill="#e879f9" opacity="0.16" />
            <polygon points="50,18 76,34 76,66 50,82 24,66 24,34" fill={`url(#gift-box-${uid})`} stroke="#fae8ff" strokeWidth="1.5" />
            <polyline points="24,34 50,50 76,34" fill="none" stroke="#ffffff" strokeWidth="1.3" strokeOpacity="0.85" />
            <line x1="50" y1="50" x2="50" y2="82" stroke="#ffffff" strokeWidth="1.3" strokeOpacity="0.85" />
            <polygon points="50,30 58,38 50,46 42,38" fill="#fef08a" opacity="0.9" />
          </g>
        );

      case 'shard_aether':
        return (
          <g filter={`url(#glow-${uid})`}>
            <defs>
              <linearGradient id={`shard-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e0f2fe" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
            <circle cx="50" cy="50" r="30" fill="#38bdf8" opacity="0.16" />
            <polygon points="50,14 70,44 50,86 30,44" fill={`url(#shard-${uid})`} stroke="#e0f2fe" strokeWidth="1.4" />
            <polygon points="50,14 70,44 50,50" fill="#ffffff" opacity="0.35" />
            <polygon points="50,50 30,44 50,86" fill="#0284c7" opacity="0.45" />
          </g>
        );

      default:
        return (
          <g>
            <polygon points="50,18 76,50 50,82 24,50" fill="#64748b" stroke="#cbd5e1" strokeWidth="1.5" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label={id}
    >
      <defs>
        <filter id={`glow-${uid}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {renderArt()}
    </svg>
  );
};

export default WeaponArt;
