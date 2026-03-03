export interface Book {
  id:               number;
  userId:           number;
  title:            string;
  body:             string;
  isbn:             string;
  category:         string;
  publishedYear:    number;
  coverImage?:      string;
  totalCopies:      number;
  availableCopies:  number;
  issuedCopies:     number;
  addedDate:        string;
  addedBy:          string;
}
