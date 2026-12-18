"use client";

import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GlassCard, GlassButton, GlassBadge } from "@/components/ui";
import { Container } from "@/components/ui/Container";
import { SplitText } from "@/components/animations/SplitText";
import { ChevronDown } from "lucide-react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface Team {
  id: string;
  name: string;
  fullName: string;
  base: string;
  country: string;
  colour: string;
  secondaryColour?: string;
  logoUrl?: string;
  firstEntry: number;
  championships: number;
  wins: number;
  podiums: number;
  poles: number;
  fastestLaps: number;
  currentDriverNumbers: number[];
  chassis: string;
  powerUnit: string;
  technicalDirector?: string;
  teamPrincipal?: string;
  website?: string;
  socialMedia?: {
    twitter?: string;
    instagram?: string;
    youtube?: string;
  };
}

const TEAM_TECH_SPECS: Record<string, {
  chassis: {
    name: string;
    details: Array<{ label: string; value: string }>;
  };
  powerUnit: {
    name: string;
    details: Array<{ label: string; value: string }>;
  };
  aerodynamics: {
    details: Array<{ label: string; value: string }>;
  };
  gearbox: {
    name: string;
    details: Array<{ label: string; value: string }>;
  };
  suspension: {
    details: Array<{ label: string; value: string }>;
  };
  tyres: {
    supplier: string;
    details: Array<{ label: string; value: string }>;
  };
  electronics: {
    details: Array<{ label: string; value: string }>;
  };
}> = {
  "mercedes": {
    chassis: {
      name: "Mercedes W15",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Mercedes M15 E Performance",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Petronas Primax (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element adjustable mainplane" },
        { label: "Rear Wing", value: "DRS-enabled with beam wing" },
        { label: "Floor", value: "Ground-effect venturi tunnels" },
        { label: "Sidepods", value: "Zero-pod concept with undercut" },
        { label: "Bargeboards", value: "Integrated into sidepod leading edge" },
      ],
    },
    gearbox: {
      name: "Mercedes 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium/carbon composite casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "red-bull-racing": {
    chassis: {
      name: "Red Bull RB20",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Honda RBPTH002",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Shell V-Power (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with flexible endplates" },
        { label: "Rear Wing", value: "DRS-enabled with spoon profile" },
        { label: "Floor", value: "Optimized ground-effect tunnels" },
        { label: "Sidepods", value: "Aggressive undercut with inlet shaping" },
        { label: "Beam Wing", value: "Integrated with rear crash structure" },
      ],
    },
    gearbox: {
      name: "Red Bull 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, heave element" },
        { label: "Rear", value: "Pullrod, torsion spring, heave element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "ferrari": {
    chassis: {
      name: "Ferrari SF-24",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Ferrari 066/12",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Shell V-Power (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with sculpted endplates" },
        { label: "Rear Wing", value: "DRS-enabled with V-profile" },
        { label: "Floor", value: "Ground-effect with optimized fences" },
        { label: "Sidepods", value: "Wide inlet with aggressive undercut" },
        { label: "Engine Cover", value: "Sculpted for airflow management" },
      ],
    },
    gearbox: {
      name: "Ferrari 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium/carbon composite casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "mclaren": {
    chassis: {
      name: "McLaren MCL38",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Mercedes M15 E Performance",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Petronas Primax (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with flexible endplate design" },
        { label: "Rear Wing", value: "DRS-enabled with parallel mainplane" },
        { label: "Floor", value: "Ground-effect with vortex generators" },
        { label: "Sidepods", value: "Conventional shape with aggressive undercut" },
        { label: "Engine Cover", value: "Tapered 'shark fin' design" },
      ],
    },
    gearbox: {
      name: "McLaren 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, heave element" },
        { label: "Rear", value: "Pullrod, torsion spring, heave element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "aston-martin": {
    chassis: {
      name: "Aston Martin AMR24",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Mercedes M15 E Performance",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Petronas Primax (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with wave-profile endplates" },
        { label: "Rear Wing", value: "DRS-enabled with curved mainplane" },
        { label: "Floor", value: "Ground-effect with shaped fences" },
        { label: "Sidepods", value: "Wide inlet with internal aero shaping" },
      ],
    },
    gearbox: {
      name: "Aston Martin 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "alpine": {
    chassis: {
      name: "Alpine A524",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Renault E-Tech RE24",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "BP Ultimate (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with slotted endplates" },
        { label: "Rear Wing", value: "DRS-enabled with spoon profile" },
        { label: "Floor", value: "Ground-effect with vortex control" },
        { label: "Sidepods", value: "Red Bull-style undercut" },
      ],
    },
    gearbox: {
      name: "Alpine 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, heave element" },
        { label: "Rear", value: "Pullrod, torsion spring, heave element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "williams": {
    chassis: {
      name: "Williams FW46",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Mercedes M15 E Performance",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Petronas Primax (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with simplified endplates" },
        { label: "Rear Wing", value: "DRS-enabled with standard profile" },
        { label: "Floor", value: "Ground-effect with basic fences" },
        { label: "Sidepods", value: "Conventional inlet design" },
      ],
    },
    gearbox: {
      name: "Williams 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "rb": {
    chassis: {
      name: "RB VCARB 01",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Honda RBPTH002",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Shell V-Power (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with Red Bull-style endplates" },
        { label: "Rear Wing", value: "DRS-enabled with parallel mainplane" },
        { label: "Floor", value: "Ground-effect with simplified tunnels" },
        { label: "Sidepods", value: "Red Bull-style aggressive undercut" },
      ],
    },
    gearbox: {
      name: "RB 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, heave element" },
        { label: "Rear", value: "Pullrod, torsion spring, heave element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "sauber": {
    chassis: {
      name: "Sauber C44",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Ferrari 066/12",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Shell V-Power (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with basic endplates" },
        { label: "Rear Wing", value: "DRS-enabled with standard profile" },
        { label: "Floor", value: "Ground-effect with basic fences" },
        { label: "Sidepods", value: "Conventional design" },
      ],
    },
    gearbox: {
      name: "Sauber 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
  "haas": {
    chassis: {
      name: "Haas VF-24",
      details: [
        { label: "Construction", value: "Carbon fibre monocoque with honeycomb structure" },
        { label: "Length", value: "5,500 mm (max)" },
        { label: "Width", value: "2,000 mm (max)" },
        { label: "Height", value: "950 mm (max)" },
        { label: "Weight", value: "798 kg (including driver, dry)" },
        { label: "Front Suspension", value: "Pushrod, inboard torsion springs/dampers" },
        { label: "Rear Suspension", value: "Pullrod, inboard torsion springs/dampers" },
      ],
    },
    powerUnit: {
      name: "Ferrari 066/12",
      details: [
        { label: "Configuration", value: "1.6L V6 Turbo Hybrid" },
        { label: "Cylinder Bank Angle", value: "90°" },
        { label: "Max RPM", value: "15,000 rpm (regulated)" },
        { label: "Turbo", value: "Single turbocharger with MGU-H" },
        { label: "MGU-K", value: "Motor Generator Unit - Kinetic (160 hp)" },
        { label: "MGU-H", value: "Motor Generator Unit - Heat" },
        { label: "Energy Store", value: "4 MJ per lap deployment" },
        { label: "Fuel", value: "Shell V-Power (E10 sustainable)" },
      ],
    },
    aerodynamics: {
      details: [
        { label: "Front Wing", value: "4-element with Ferrari-style endplates" },
        { label: "Rear Wing", value: "DRS-enabled with standard profile" },
        { label: "Floor", value: "Ground-effect with basic fences" },
        { label: "Sidepods", value: "Ferrari-inspired undercut" },
      ],
    },
    gearbox: {
      name: "Haas 8-speed + Reverse",
      details: [
        { label: "Type", value: "Seamless shift, longitudinally mounted" },
        { label: "Gears", value: "8 forward + 1 reverse" },
        { label: "Material", value: "Titanium casing" },
        { label: "Shift Time", value: "< 50 ms" },
      ],
    },
    suspension: {
      details: [
        { label: "Front", value: "Pushrod, torsion spring, third element" },
        { label: "Rear", value: "Pullrod, torsion spring, third element" },
        { label: "Dampers", value: "Multimatic adaptive" },
        { label: "Steering", value: "Power-assisted rack & pinion" },
      ],
    },
    tyres: {
      supplier: "Pirelli",
      details: [
        { label: "Front Size", value: "305/720-R18" },
        { label: "Rear Size", value: "405/720-R18" },
        { label: "Compounds", value: "C1 (Hard) to C5 (Soft)" },
        { label: "Wet/Intermediate", value: "Full wet & intermediate available" },
      ],
    },
    electronics: {
      details: [
        { label: "ECU", value: "McLaren Applied Technologies TAG-320" },
        { label: "Data Logger", value: "Standard FIA unit" },
        { label: "Telemetry", value: "Real-time bi-directional" },
        { label: "Steering Wheel", value: "Carbon fibre with integrated display" },
      ],
    },
  },
};

interface TeamTechSpecsProps {
  team: Team;
}

export function TeamTechSpecs({ team }: TeamTechSpecsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(section.querySelectorAll(".spec-card"), {
        opacity: 0,
        y: 30,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.08,
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, [expandedSection]);

  const specs = TEAM_TECH_SPECS[team.id];

  if (!specs) {
    return (
      <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
        <Container size="2xl">
          <div className="text-center py-16 text-secondary">
            <p>Technical specifications not available for this team.</p>
          </div>
        </Container>
      </section>
    );
  }

  const sections = [
    { id: "chassis", title: "Chassis", icon: "🏗️", data: specs.chassis },
    { id: "powerUnit", title: "Power Unit", icon: "⚡", data: specs.powerUnit },
    { id: "aerodynamics", title: "Aerodynamics", icon: "🌬️", data: { details: specs.aerodynamics.details } },
    { id: "gearbox", title: "Gearbox", icon: "⚙️", data: specs.gearbox },
    { id: "suspension", title: "Suspension", icon: "🔧", data: { details: specs.suspension.details } },
    { id: "tyres", title: "Tyres", icon: "🏎️", data: specs.tyres },
    { id: "electronics", title: "Electronics", icon: "💻", data: { details: specs.electronics.details } },
  ];

  return (
    <section ref={sectionRef} className="py-20 bg-obsidian-900/50">
      <Container size="2xl">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <SplitText text="TECHNICAL SPECIFICATIONS" as="h2" className="font-display-bold text-display-md text-primary mb-4" split="words" stagger={0.08} />
          <p className="text-body-lg text-secondary">2024 season technical breakdown for {team.name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section, index) => (
            <SpecCard
              key={section.id}
              section={section}
              teamColour={team.colour}
              teamSecondaryColour={team.secondaryColour || team.colour}
              isExpanded={expandedSection === section.id}
              onToggle={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
              index={index}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

interface SpecCardProps {
  section: {
    id: string;
    title: string;
    icon: string;
    data: {
      name?: string;
      supplier?: string;
      details: Array<{ label: string; value: string }>;
    };
  };
  teamColour: string;
  teamSecondaryColour: string;
  isExpanded: boolean;
  onToggle: () => void;
  index: number;
}

function SpecCard({ section, teamColour, teamSecondaryColour, isExpanded, onToggle, index }: SpecCardProps) {
  return (
    <GlassCard
      className="spec-card relative overflow-hidden group h-full"
      hover
      strong
      padding="none"
      style={{ "--team-accent": teamColour, "--team-secondary": teamSecondaryColour, transitionDelay: `${index * 0.05}s` } as React.CSSProperties}
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[var(--team-accent)] to-[var(--team-secondary)]" />

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">{section.icon}</span>
            <div>
              <h3 className="font-display-bold text-heading-lg text-primary">{section.title}</h3>
              {section.data.name && (
                <p className="text-body-sm text-secondary">{section.data.name}</p>
              )}
              {section.data.supplier && (
                <p className="text-body-sm text-secondary">Supplier: {section.data.supplier}</p>
              )}
            </div>
          </div>
          <button
            onClick={onToggle}
            className="flex-shrink-0 w-8 h-8 rounded-xl glass hover:glass-strong transition-all duration-300 flex items-center justify-center"
            aria-expanded={isExpanded}
            aria-label={isExpanded ? `Collapse ${section.title}` : `Expand ${section.title}`}
          >
            <ChevronDown
              className="h-5 w-5 text-secondary transition-transform duration-300"
              style={{ transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)" } as React.CSSProperties}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Details */}
        <div className={isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0"} style={{ transition: "max-height 0.4s ease-out, opacity 0.3s ease-out", overflow: "hidden" } as React.CSSProperties}>
          <div className="space-y-3 pt-2 border-t border-border-hairline">
            {section.data.details.map((detail, i) => (
              <div key={i} className="flex items-center justify-between gap-4 py-2" style={{ transitionDelay: `${i * 0.03}s` } as React.CSSProperties}>
                <dt className="text-body-sm text-secondary flex-1">{detail.label}</dt>
                <dd className="text-body-sm text-primary font-medium font-mono-tabular text-right flex-shrink-0 whitespace-nowrap">{detail.value}</dd>
              </div>
            ))}
          </div>
        </div>
      </div>
    </GlassCard>
  );
}