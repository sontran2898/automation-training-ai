export const getTimeStamp = () => {
  const now = new Date();
  return `${now.getHours()}${now.getMinutes()}${now.getSeconds()}`;
};

export const getDateTimeStamp = () => {
  const now = new Date();

  return `${now.getDate()}${now.getMonth() + 1}${now.getFullYear()}${now.getHours()}${now.getMinutes()}${now.getSeconds()}`;
};
