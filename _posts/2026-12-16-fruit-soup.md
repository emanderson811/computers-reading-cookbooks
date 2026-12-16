---
layout: page
title: "Fruit Soup: A Scandinavian Holiday Tradition"
date: 2026-12-16
tags:
- recipes
- text analysis
author: Erin
excerpt: A look at the most common (and uncommon) ingredients in fruit soup recipes.
image: fruit-soup_wordcloud.png
---

Throughout this project, one type of recipe has caught my eye over and over again: fruit soup. I have tried many recipes from my own Swedish family history, but I had never heard of this one until this project, and I've been gathering fruit soup recipes for months. So, I thought I'd share this little exploration just in time for the holidays. Enjoy! 🎁

Frequently appearing in chapters of Iowa's community cookbooks titled "Ethnic Food" or "Our Heritage", examples most often contain spices and dried fruit simmered in water or grape juice and thickened with tapioca. Serving suggestions vary, with contributors explaining their personal serving suggestions: the soup can be served hot or cold, as a full meal, plain, over ice cream, or topped with whipped cream or a dash of brandy. Several specifically mention fruit soup being a Christmas or New Year's family tradition. 

{% include image-float.html objectid="/assets/tx715-2-m53-f66x-1960-norwegian-fruit-soup.jpg" width="25" float="end" caption="From Food for Fellowship, 1960" alt="recipe for Norwegian Fruit Soup with a hand-drawn stick figure man holding up a fish." %}

The particular version of fruit soup discussed here has its historical roots in Scandinavian countries, but soups containing fruit are also part of cuisines across Europe, the Middle East, and Asia. In *The Minnesota Ethnic Food Book*, authors Kaplan, Hoover, and Moore describe the distinction between fruit soup recipes from different Scandanavian traditions: 

{% include blockquote.html quote="Norwegians claim that Swedes make their fruit or sweet soups from 'lighter' ingredients -- golden raisins, pears, peaches, and so forth -- while the Norse version calls for prunes, black raisins, and other darker fruits. Swedish Americans reply that they have no fixed preferences. Danish Americans toss any fruit in the household into their sodsuppe: home-canned, dried, or store-bought, without distinction. All groups agree, however, that this soup, nearly a compote, can serve as a one-dish meal." %}


## Fruit Soup Recipe Ingredients

Use the interactive word cloud below to explore frequently used ingredients and ingredient pairings from the **51 fruit soup recipes** identified in the Iowa Community Cookbooks Corpus. Each ingredient’s size reflects the number of recipes containing that ingredient (rather than the raw freqencies of the words, each ingredient is counted once per recipe). The cloud includes ingredients named anywhere in the recipe, including optional additions, substitutions, and toppings. Ingredient variants have been combined when they represent the same ingrdient, such as apple and apples, while apples and apple juice count separately.

{% include cookbook-viz/fruit-soup-word-cloud.html %}

## About the Data

I used AntConc to identify recipes by searching for variations of the recipe title including: fruit soup, sweet soup, fruktsoppe, sot suppe, sod suppe. Additional recipes were identified by searching for co-occuring ingredients that are unique to this recipe ("tapioca" and "prunes," for example). Some recipes for fruit soups were not included in this analysis because they veered too far from the common ingredients and preparation methods of the Scandinavian versions to be considered in the same recipe family (a blended fruit gazpacho, for example). This was a judgement call I made by reviewing the recipes individually.

I screen captured each identified recipe from the cookbook PDFs and copied the OCR'd text into a plain text file which I then structured as JSON for easier use in the visualizations. A special thank you to DSI student assistant Mary Witkowski for reviewing and cleaning the JSON file text for accuracy.

## Resources


Kaplan, Anne R., Marjorie A. Hoover, and Willard B. Moore. *The Minnesota Ethnic Food Book*. Minnesota Historical Society Press, 1986.

Ojakangas, Beatrice, and Michael Grimaldi. *Scandinavian Feasts*. Stewart, Tabori & Chang, 1992.

Wikipedia."Fruktsoppa," last modified May 30, 2026, 06:57 (UTC), https://en.wikipedia.org/wiki/Fruktsoppa.

"Sot Suppe (Norwegian Sweet Soup): A Cozy Scandinavian Classic," *California Prunes*. https://californiaprunes.org/recipe/sot-suppe-norwegian-sweet-soup-recipe/. Accessed December 16, 2026.