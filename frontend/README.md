# WildEdge frontend

## Open a preview

After extracting the ZIP, open `WildEdge-Preview.html` in a browser. This self-contained snapshot includes the species guide, keyboard search, motion controls, optional synthesized forest sounds, review notes and export. The analysis screens require a running project for processing.

## Run with the existing backend

1. From the WildEdge folder, start the Python service using the instructions in the original project README. It listens on port 8000.
2. In another terminal, run the following commands from WildEdge.

```powershell
cd frontend
npm install
npm run dev -- --port 5173 --strictPort
```

3. Open http://localhost:5173 and choose **Workspace** to check the API connection. The existing backend allows local frontend origins on port 5173. If that port is busy, stop the other local dev server before starting this one.

The source entry point is `index.html`. Run `npm run build` to compile a production build into `dist`. The standalone HTML snapshot is separate from the Vite build.

## Working with the interface

- Use **Ctrl + K** or **Command + K** to search by species, scientific name or tool. Use **Escape** to dismiss a dialog.
- Use the scene controls or swipe horizontally on the overview to change the featured animal. Pause motion next to the sound switch. The interface respects reduced motion on startup.
- **Population diversity** is the original population analysis tool. The workspace chart uses illustrative data. The **Safety review** is a notebook for documenting evidence and limitations.
- Reports include the latest successful output from each analysis and your saved review notes. The browser keeps these in memory until the page is closed or refreshed. Download JSON or use Print to save a PDF before leaving. Exports can include input filenames, sample identifiers and notes.

## Assets and references

The elephant photograph comes from the supplied WildEdge project. The tiger and red wolf images are generated illustrations. Wildlife imagery is decorative and is not used as research data.

- [Asian elephant — WWF](https://www.worldwildlife.org/species/elephant/asian-elephant/)
- [Tiger — WWF](https://www.worldwildlife.org/species/tiger/)
- [Red wolf — U.S. Fish & Wildlife Service](https://www.fws.gov/species/red-wolf-canis-rufus)

Species conservation labels follow the starter project. All frontend service calls use the original `src/services/api.js`. No changes to backend code, data, models, Python dependencies or frontend package dependencies are required.
