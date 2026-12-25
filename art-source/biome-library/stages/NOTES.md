# Battle stage quality checks

Doc 56 keeps the variant 1 source bytes and floor estimates. The validator checks their floor openness and reports when a retained estimate differs from the strongest measured horizon. All newly produced stages must meet the measured-horizon tolerance. QA used decoded quality 90 WebPs and 390 px thumbnails with two dark silhouettes over the floor band.

## SC-1 · Basement

- The 13 new scenes use clear floor starts from y594 to y685. In their decoded foreground, strong luminance edges cover no more than 1.01% of the sample. The largest distance between a measured horizon and the strongest band is 23 px. The closest pair of same-kind thumbnails differs by 24.72 of 255 in mean RGB distance.
- Reviewed the 16 previews at 390 px with two dark unit silhouettes. The deep Lost Property Cage and Steam Manifold keep their visible depth above the open foreground. The three-quarter angles, the management banners and the four distinct Heart rooms remain readable at phone size.
- The preserved Basement final has its original y660 floor estimate, while the dominant derivative band peaks at y569. Its inspected floor remains open and its source stays unchanged.
