/** Imperative handle exposed by composite fields (pickers) so a form can validate
    them in order and move focus to the first problem, like native constraint validation. */
export interface FieldHandle {
  validate: () => boolean;
}
