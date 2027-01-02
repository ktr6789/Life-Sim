import type { Gender } from "./gender";

// Everybody the stories bring with them who isn’t in your family or your circle.
// Names that start with a title are left out, because “Mrs” is the first word of too many people.
// Somebody left out of here is still “they”.
const women = `Hester Vane, Bettina Crowe, Odile Strand, Salma Idris, Nadia Quist, Imogen Ferro, Wilma Oake, Marian Thole, Dolores Pike, Nina Farrow, Bianca, Ivy Strand, Dot Harrigan, Ines Caldeira, Peg Roper, Cress Holt, Marisol, Bonnie, Alma Voss, Winnie Sato,
Zadie, Hettie Broadbent, Cordelia Rackham, Ernestine Pocock, Lydia Winslet, Agatha Hopkirk, Petra Lang, Lena Fairweather, Priya Nolan,
Tamsin Reyes, Verity Marsh, Petra Vance, Tilly, Mabel Osei, Helena Marsh, Ruth Tanaka, Margot Hale,
Leocadia Larch, Bettany Crumb, Xanthe Bligh, Sidonie Prynne, Genevieve Stubbs, Calypso Lowe, Calliope Dane, Amara Diallo, Temperance Boyle, Tabitha Moon,
Hepzibah Grice, Thirza Wexcombe, Lavinia Brock, Zofia, Kerensa, Nettie, Dorcas, Prudence Ambler, Petronella Hythe, Rufina Ibbotson,
Lettice Swann, Cosima Tolland, Vesper Loxley, Drusilla Kettering, Ursula Birtwhistle, Mirabel Ashgrove, Philomena Sackville, Hermione Tremlett, Cecily Strickland, Beatrix Bellamy, Romilly Penhallow,
Oonagh, Sunniva, Mirela, Ingrid, Solange, Nerys, Thora, Perpetua, Araminta Lisle, Jocasta Mudge, Evadne Cribb, Corisande Pinnock, Hyacinth Bottomley, Dymphna, Elspeth, Hildegard Rooke,
Gwen Pollard, Sunita Rao, Imelda Cross, Lorraine Tiller, Philippa Dunne, Judith Marlowe, Portia Lang, Saskia Thorne, Bronwyn Slate, Celeste Marr, Delphine Cobb, Farida Haddad, Shona Blythe, Tansy Wills, Rhona Pike, Lupe Santos, Anouk Perrin, Hattie Grove, Poppy Lund, Suki Tanaka, Dani Croft,
Roz Tilbury, Augusta Flint, Delia Onslow, Calla Amberley, Halina Brodzki, Nour Sabeth,
Ottilie Farr, Ama Boateng, Nasrin Halabi, Greta Pyke, Constance Ellery, Roswitha Lindahl, Delia Marsden, Willow Ashdown, Edie Lockhart, Ilse Kovar, Doreen Spall`;
const men = `Tobias Ekwall, Ludo Marchetti, Piers Halloran, Fergus Nye, Jory Blackwood, Callum Dray, Danny Frost, Anselm Crewe, Dominic Fairlight, Osric, Bram, Ray Castle, Cole Mercer, Abel Crane, Walter Pym, Nev Papas, Stan Lomax, Bernard Quill, Lionel Abara, Tadeusz, Kelvin, Hector Bray,
Percy, Cyril Appleyard, Dudley Quarmby, Wilfred Tunnicliffe, Mortimer Cobbold, Bertram Ferris, Simon Voss, Miles Okonjo, Jonah, Otis Grant,
Dorian Glass, Raimundo Sant, Lazlo Finch, Evander Tidy, Rafe Coulter, Leander Salter, Gulliver Tolley, Torquil Vess,
Jonah Pell, Ravi Stroud, Colm Abbott, Corin, Theo Lund, Colin Adeyemi, Tomas Quill,
Obadiah Stannard, Jethro Skelton, Swithin Arkwright, Mungo, Cormac, Thaddeus, Jago, Horatio Bostock, Montague Frome, Ulrich Penhale, Roderick Nuttall, Silas Grenfell,
Sefton Crake, Pascoe Quayle, Osbert Truscott, Benedict Haversham, Cornelius Vantreight, Leopold Marchbanks, Ignatius Peverell, Horace Ollerton, Augustin Hartnoll,
Kwame, Crispin, Vikram, Ezra, Basil Whitlam, Ptolemy Garrick, Lysander Wetherby, Clovis, Orson, Gervase, Norbert, Casimir, Lucian Tollemache, Septimus Larkspur,
Dermot Lyle, Barry Stoddart, Howard Penn, Yusuf Karan, Magnus Eide, Terrence Obi, Fergus Vane, Damien Kroll, Julian Peake, Anders Holm, Rupert Ainge, Olly Trent, Dougal Reid, Marek Novak, Benji Okoro, Cyrus Bell, Toby Marsh, Zeke Lowry, Idris Vaughan, Kieran Fogg, Wilf Ames,
Bevan Tidy, Tarquin Sholto, Stellan Rook, Emre Caddick, Ilyan Dresk, Petrik Osho,
Gareth Loomis, Tariq Selwyn, Laszlo Benedek, Alasdair Orr, Winston Tate, Auberon Fisk, Bruno Stack, Viktor Brandt, Fabian Rusk`;
const list = (names: string, gender: Gender) =>
  names.split(/,\s+/).map((name) => [name, gender] as const);
export const characters = new Map<string, Gender>([
  ...list(women, "f"),
  ...list(men, "m"),
]);
