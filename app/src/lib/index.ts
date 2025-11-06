export function getInitials(firstName: string, lastName: string): string {
    // Get the first letter of the first name
    const firstNameInitial: string = firstName.charAt(0);

    // Get the first letter of the last name
    const lastNameInitial: string = lastName.charAt(0);

    // Concatenate the initials
    //const initials: string = firstNameInitial + lastNameInitial;
    const initials: string = firstNameInitial;

    return initials;
}