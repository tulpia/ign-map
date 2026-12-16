/**
 * Thème « suisse » pour Mantine.
 *
 * Inspiré de Josef Müller-Brockmann (Grid Systems in Graphic Design) et de ses
 * adaptations au web :
 * - une seule famille linéale (Inter), hiérarchie par la taille et la graisse ;
 * - une échelle typographique courte, interlignages calés sur une trame de 4 px ;
 * - espacements en multiples de 4 / 8 px ;
 * - angles droits, aucune ombre : la structure vient des filets et du blanc ;
 * - noir, blanc, gris neutres et un seul accent rouge.
 * Les couleurs sont définies pour le clair et le sombre (color scheme Mantine).
 */
// Utils
import {
  ActionIcon,
  AppShell,
  Button,
  Card,
  createTheme,
  Input,
  MantineColorsTuple,
  Modal,
  Paper,
  Popover,
  Select,
  Skeleton,
  Tooltip,
} from "@mantine/core";

// Rouge suisse : la nuance 6 (#e30613) est l'accent, en clair comme en sombre.
const swissRed: MantineColorsTuple = [
  "#fff0f0",
  "#ffdede",
  "#ffbcbc",
  "#ff9494",
  "#ff5c5c",
  "#f72a2a",
  "#e30613",
  "#c00510",
  "#9e040d",
  "#7a030a",
];

// Gris strictement neutres (sans la teinte bleutée par défaut de Mantine).
const gray: MantineColorsTuple = [
  "#f7f7f7",
  "#efefef",
  "#e2e2e2",
  "#d0d0d0",
  "#adadad",
  "#8a8a8a",
  "#666666",
  "#4d4d4d",
  "#333333",
  "#1a1a1a",
];

// Palette du mode sombre : dark[0] = texte, dark[7] = fond, dark[4] = filets.
const dark: MantineColorsTuple = [
  "#ededed",
  "#c8c8c8",
  "#a3a3a3",
  "#7a7a7a",
  "#3a3a3a",
  "#2a2a2a",
  "#1c1c1c",
  "#121212",
  "#0c0c0c",
  "#070707",
];

const fontFamily =
  "'Inter Variable', Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";

const theme = createTheme({
  fontFamily,
  fontFamilyMonospace:
    "ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace",

  colors: { swissRed, gray, dark },
  primaryColor: "swissRed",
  primaryShade: { light: 6, dark: 6 },
  black: "#111111",
  white: "#ffffff",
  autoContrast: true,

  // Angles droits partout.
  defaultRadius: 0,
  radius: { xs: "0", sm: "0", md: "0", lg: "0", xl: "0" },

  // Pas d'ombres : la hiérarchie passe par les filets et l'espace.
  shadows: { xs: "none", sm: "none", md: "none", lg: "none", xl: "none" },

  // Espacements sur une trame de 4 px (rythme de base 8 px).
  spacing: {
    xs: "0.25rem", // 4
    sm: "0.5rem", // 8
    md: "1rem", // 16
    lg: "1.5rem", // 24
    xl: "2rem", // 32
  },

  // Échelle courte (~1,25) ; chaque interlignage tombe sur un multiple de 4 px.
  fontSizes: {
    xs: "0.75rem", // 12 / 16
    sm: "0.875rem", // 14 / 20
    md: "1rem", // 16 / 24
    lg: "1.25rem", // 20 / 28
    xl: "1.5rem", // 24 / 32
  },
  lineHeights: {
    xs: "1.3333",
    sm: "1.4286",
    md: "1.5",
    lg: "1.4",
    xl: "1.3333",
  },

  headings: {
    fontFamily,
    fontWeight: "700",
    textWrap: "balance",
    sizes: {
      h1: { fontSize: "3rem", lineHeight: "1.1667" }, // 48 / 56
      h2: { fontSize: "2.25rem", lineHeight: "1.2222" }, // 36 / 44
      h3: { fontSize: "1.75rem", lineHeight: "1.2857" }, // 28 / 36
      h4: { fontSize: "1.5rem", lineHeight: "1.3333" }, // 24 / 32
      h5: { fontSize: "1.25rem", lineHeight: "1.4", fontWeight: "600" }, // 20 / 28
      h6: { fontSize: "1rem", lineHeight: "1.5", fontWeight: "600" }, // 16 / 24
    },
  },

  focusRing: "auto",
  cursorType: "pointer",

  components: {
    AppShell: AppShell.extend({
      defaultProps: { withBorder: true },
    }),
    Button: Button.extend({
      styles: { label: { fontWeight: 500, letterSpacing: 0 } },
    }),
    ActionIcon: ActionIcon.extend({
      defaultProps: { variant: "default" },
    }),
    Input: Input.extend({
      defaultProps: { radius: 0 },
    }),
    InputWrapper: Input.Wrapper.extend({
      styles: {
        label: { fontWeight: 500, marginBottom: "0.25rem" },
        error: { marginTop: "0.25rem" },
      },
    }),
    Modal: Modal.extend({
      defaultProps: {
        radius: 0,
        shadow: "none",
        overlayProps: { backgroundOpacity: 0.6, blur: 0 },
      },
      styles: {
        content: { border: "1px solid var(--mantine-color-default-border)" },
        header: {
          borderBottom: "1px solid var(--mantine-color-default-border)",
          marginBottom: "1rem",
        },
        title: { fontWeight: 700, fontSize: "var(--mantine-font-size-lg)" },
      },
    }),
    Paper: Paper.extend({ defaultProps: { radius: 0, shadow: "none" } }),
    Card: Card.extend({
      defaultProps: { radius: 0, shadow: "none", withBorder: true },
    }),
    Popover: Popover.extend({ defaultProps: { radius: 0, shadow: "none" } }),
    Tooltip: Tooltip.extend({ defaultProps: { radius: 0 } }),
    Skeleton: Skeleton.extend({ defaultProps: { radius: 0 } }),
    // Label flottant des filtres (styles dans src/mantine.css).
    Select: Select.extend({
      classNames: (_theme, props) => ({
        root: `selectRoot ${props.value ? "is-filled" : ""}`,
        label: "selectLabel",
        input: "selectInput",
      }),
    }),
  },
});

export default theme;
