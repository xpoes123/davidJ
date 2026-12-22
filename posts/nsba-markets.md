# I built a prediction market for Science Bowl

**Date:** December 22, 2026

NSBA is a Science Bowl league with 14 teams, where captains draft their players. This summer I built a prediction market for it. Instead of elections you're trading on stuff like who wins the conference, or who gets the most chem points. I wrote the first code on June 6, people were trading on June 8, and by the end of the season there were about 15,600 trades from 66 people and 7 bots.

![A season-long market with several lines moving around, one of them ending near 100%](img/blogs/nsba-markets/market.webp)

*One of the season-long markets. The names are made up.*

## Why give high schoolers a market

Most of the people in this league are high schoolers, so I want to be clear about what this was. It was a market simulation. Everyone started with 1,000 fake units, nobody could put their own money in, and there was a small prize pool for the top 6.

The point was to teach people how trading actually works. In the first week I told everyone the goal was to learn why Jane Street and the Senate will always beat you. People see sports betting and prediction market ads all the time now, and I'd rather they find out with fake units that the sharp money crushes everyone else. More on whether that worked at the end.

## Trading against a formula

A lot of the Science Bowl community already uses Manifold, so I modeled it after that. I wanted moving over from Manifold to take as little effort as possible.

The first big decision was to not have an order book. On Kalshi, if you want to buy Yes at 51 cents, someone has to be there to sell it to you. That really only works when there's a lot of liquidity, and I had one Science Bowl league. Teaching everyone to be a market maker also seemed like a lot of work.

So instead you trade against a formula called LMSR. Every outcome $i$ has a number $q_i$, which is how many shares of it people hold. The cost function is

$$C(q) = b \ln \sum_i e^{q_i / b}$$

and what you pay for a trade is $C(q_{\text{after}}) - C(q_{\text{before}})$. The price of each outcome falls out of that:

$$p_i = \frac{e^{q_i / b}}{\sum_j e^{q_j / b}}$$

If you've done any machine learning, that's just softmax. The prices always add up to 1, there's always someone to trade with, and every share you buy moves the market.

The $b$ controls liquidity. Say $b = 100$ and a market is at 50%. Buying 50 shares of Yes costs about 28 units and moves it to 62%. The next 50 cost about 34.

![Price against shares bought, for b = 100 and b = 250](img/blogs/nsba-markets/price.svg)

The formula pays for all of this by losing money, but you know the worst case before you open the market. If all $N$ outcomes start at the same price, it's $b \ln N$, so about 69 units for a yes/no market at $b = 100$. I started most markets there and raised the game winner markets to 250, since those got the most trading.

## Every trade goes through one function

You could trade from the website, with a limit order, with a bot, or through the API. I didn't want four versions of the rules, so all of them call the same function, and that function does everything in one database transaction.

![The website, limit orders, bots and public API all go through one Postgres transaction](img/blogs/nsba-markets/trade.svg)

The order matters. The price depends on every trade before it, so two trades can't both read the same $q$. The first thing a trade does is lock the market's row in Postgres, and everyone else trading that market waits their turn. There are faster ways to do this, but it's one league, so I don't care.

Locking keeps the math right, but it can still feel bad to use. You see 50%, someone buys right before you, and now you're paying 58%. So the website sends the price you were looking at along with the trade. If it got worse by 2 points or more, it stops and asks you again. If it got better, it just goes through. Kalshi and sportsbooks do something similar.

The trade log only ever gets added to. That ended up being really useful, because most of the numbers in this post come from going back through it.

## Betting No is harder than it sounds

For a yes/no market, No is just the other side. But "who wins the conference" has 7 teams in it. What does No on one team even mean?

The easy answer is to make every team its own yes/no market, which is how Kalshi does it. I decided to do that, and then like half an hour later decided not to. The 7 prices wouldn't have to add up to 100% anymore, so it would be less about the teams and more about exploiting inefficiencies.

What I ended up with is that No on a team buys the same number of shares of every other team. If any of them win you get paid, so it's the same bet. The catch is that it's one bet to you and six trades to the database. So the site keeps a record of which shares belong to a No, shows them as one position, and only lets you sell them together.

Teams getting eliminated partway through is a similar problem. I didn't want to touch all the pricing code, so I set that team's $q$ to negative one million. Its price goes to 0 and the softmax spreads the rest over everyone who's left.

## Letting people trade live

Most of the design questions were really about incentives. The big one was whether game markets should close when the game starts. I left them open on purpose. If you can trade during a game, you have a reason to go watch it. And if you want to watch and trade other people's games, you have a reason to finish your own early.

It worked. About 44% of the trades on game markets happened in the last 3 hours before I settled them. It also paid to be there. Buys in the last hour made about 10% if you held them to the end, and buys more than a day out lost about 3%.

That's also the problem with it. After the first week of games, live trading was too strong compared to actually forecasting, so I put a flat 500 unit cap on how much you could have in one game. You could still win by watching, but being rich didn't let you win more.

The other weird part is that the traders are also the players. You can't trade on your own team or on yourself. Also, the team that's off each week writes the questions for that week, so they already know what's coming and can't trade on those games. Those checks are in the same function as everything else, so a bot can't get around them either.

## The bot builder

This was the hardest part to build. I wanted people who had never written code to be able to make a trading bot, so I made a builder where you stack blocks. You pick when it wakes up, what has to be true, and what it does.

![The bot builder, with a rule that buys Yes when the price is below 15%](img/blogs/nsba-markets/builder.webp)

*The box on the right turns your blocks back into a sentence, so you can check that it says what you meant.*

The main rule was that my server never runs anyone's code. The blocks save as a JSON document, and I wrote one interpreter that reads it. There are no loops, so a bot can't get stuck, and there's nothing for someone to break out of.

The interpreter is a function that takes the rules, the current prices and your portfolio, and gives back a list of trades. It doesn't make the trades itself. That one choice made everything else easier. If you give it old prices you get a backtest. If you print the list, you get a preview. If you send the list to the trade function, you have a live bot, with all the same limits as a person.

Some blocks only make sense because of the formula. One of them is "move the price to 50%". There's no order book to look at, so you can solve for exactly how many shares that takes. It also sizes itself, since the further off the price is, the more it buys.

Going live needed some more protection. Bots run every minute, and if one run is slow the next one can start before it finishes. Both would see that the bot hasn't traded yet, and both would trade. So each run locks the bot first, the same way a trade locks a market. There's also a cooldown on each market, a setting that pauses your bot if your balance gets too low, and a switch for me that turns off every bot at once.

14 accounts ended up running one, and they made about 30% of all the trades.

## Did the sharp money win?

Yea, pretty much. 28 of the 66 people made money, and the median person lost about 40 units. The top 5 made 76% of all the winnings.

![Trading profit for each of the 66 people](img/blogs/nsba-markets/profit.svg)

What makes this worse is that the formula was handing out money the whole time. It paid out about 25,000 units more than it took in. The other 61 people still lost about 2,500 combined.

You could say the top 5 just got lucky, so I split the markets in half by when they settled. The 5 people who were ahead after the first half made about 14,000 more in the second half, and all 5 of them were up. The other 50 people who traded in both halves lost about 2,600 combined.

I went back through the trades of the people who finished first, second and third. I expected them to all be doing the same thing, but they weren't. I've rounded the numbers.

**Trader A** finished first by a lot, up around 14,000 units. They traded everything. They started the first night, and over the season they made about 2,500 trades in more than 150 markets. For most of that their typical buy was only about 10 units, and a lot of those were on things priced under 20%, where being wrong costs you almost nothing.

They also didn't wait around for markets to settle. About a third of their trades were sells, most of those were at a profit, and selling early made up around 40% of what they earned. When someone else had just moved a price, they went the other way about 60% of the time. That's basically mean reversion. In a market this small one person can push the price way too far, and Trader A was there to take the other side.

Then in the last week, when a lot of markets were nearly decided, they switched to buying things that were already above 90 cents. They did that 100 times over the season, mostly in that last week, and all 100 were right. It took about 25,000 units of buying to make about 1,000, so it's not exciting, but it's close to free money if you're actually sure.

Trader A had no trading experience before this. They landed a quant internship at a top firm their freshman year.

**Trader B** finished second, up around 5,400, and they're my favorite because of how little they risked. They never spent more than about 100 units on a single trade. Their worst market of the whole season lost them about 55 units. They made most of their money picking game winners, a little bit at a time.

The best example is the final. Right as it was starting, someone else put the max 500 units on one team, which pushed the other team down to about 7%. A few minutes before that, the championship market had the two teams close to even. Trader B bought the other team six times in under a minute for 90 units total. That team won, and the 90 units turned into about 480. The person on the other side lost all 500, plus another 920 they had put on the same team in the championship market.

That's the thing about trading against a formula. It doesn't know if a big order is smart or not, it just moves the price. So every time someone bets too big, they're leaving money there for whoever is paying attention.

**Trader C** finished third, up around 4,700, and they were the live trader. They joined about a week late, so they missed the first round of trading on the season-long markets. Instead they made over half of their money on individual games, and a lot of that came in the last few hours before a game settled. One night in July they made almost 150 trades in an hour.

They also took bigger swings than the other two, and lost around 300 units on one market and 260 on another. In the last two weeks they barely made anything. My best guess is that live trading got harder once more people were doing it.

On the other end, one person made 11 trades all season. Most of them were 200 units at a time in the first few days, before most of the games had been played. On one of them they paid about 93 cents a share, so they were risking 200 units to win 16. It lost, and so did three others like it.

So there were a few different ways to win. One person traded everything, one kept every bet small, and one watched the games. What they had in common is that they showed up all season and no single bet could knock them out. That's what I was hoping people would see, and it was a lot cheaper to learn it here.
