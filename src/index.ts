// photo-ui, the design system of the owner's photo apps (spec/product.md): its tokens' CSS is
// `photo-ui/tokens.css`, its controls' `photo-ui/controls.css`, loaded after it; its icons and
// controls are here.

/** The package's version, as `package.json` gives it; `npm run make` checks the two agree. */
export const PHOTO_UI_VERSION = "0.1.0";

export { Icon, type IconProps } from "./Icon";
export { ICON_NAMES, LUCIDE_VERSION, type IconName } from "./icon-data";
export { Button, type ButtonProps } from "./Button";
export { Select, type SelectOption, type SelectProps } from "./Select";
export {
  Checkbox,
  RadioGroup,
  Segmented,
  Slider,
  Switch,
  ToggleButton,
  type CheckboxProps,
  type RadioGroupProps,
  type RadioOption,
  type SegmentOption,
  type SegmentedProps,
  type SliderProps,
  type SwitchProps,
  type ToggleButtonProps,
} from "./Choices";
export { Dialog, DialogTitle, type DialogProps } from "./Dialog";
export { PanelButton, type PanelButtonProps, type PanelSide } from "./PanelButton";
export { Field, type FieldProps } from "./Field";
export { ComboBox, type ComboBoxItem, type ComboBoxProps } from "./ComboBox";
export { Tags, type TagItem, type TagsProps } from "./Tags";
export { PopoverContainer } from "./PopoverContainer";
export { Section, type SectionProps } from "./Section";
export { Properties, Property, type PropertiesProps, type PropertyProps } from "./Properties";

// PhotoDev's editing controls (plan phase 3, record 0015).
export { EditSlider, FINE, stepValue, typedNumber, type EditSliderProps } from "./EditSlider";
export { Swatch, type SwatchProps } from "./Swatch";

// The library's model and panels, shared by PhotoMatch and PhotoDev (plan phase 5).
export * from "./library";
