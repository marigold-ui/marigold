// The consequence a delete confirmation states up front, shared by the bulk
// delete and the per-row delete so both say the same thing.
export const deleteImpact = (soldTickets: number) =>
  soldTickets > 0
    ? `This will cancel ${soldTickets} sold ticket${soldTickets === 1 ? '' : 's'} and notify the ticket buyers. `
    : '';
