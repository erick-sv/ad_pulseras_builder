interface BraceletComponent {
  readonly kind: string;
}

/** Checks the logo plate count specified by DR-006. */
export function hasExactlyOneLogoPlate(
  components: readonly BraceletComponent[],
): boolean {
  return components.filter(({ kind }) => kind === "logo-plate").length === 1;
}
