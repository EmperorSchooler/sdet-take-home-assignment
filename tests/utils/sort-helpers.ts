export const parseDates = (items: Array<{ createdAt: string; dueDate: string }>) =>
  items.map((item) => ({
    createdAt: new Date(item.createdAt).getTime(),
    dueDate: new Date(item.dueDate).getTime(),
  }));

export const isSorted = (values: number[], descending = false) =>
  values.every((current, index) => {
    if (index === 0) return true;
    return descending ? current <= values[index - 1] : current >= values[index - 1];
  });
