import { Model } from "mongoose";

export const SubDomainGenerator = async (name: string, model: Model<any>): Promise<string> => {
  let base = name.toLocaleLowerCase().replace(/\s+/g, "-");
  let unique = base;
  let count = 1;

  while (await model.exists({ subDomain: unique })) {
    unique = `${base}-${count}`;
    count++;
  }

  return unique;
};
