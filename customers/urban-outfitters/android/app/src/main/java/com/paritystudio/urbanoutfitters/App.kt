package com.paritystudio.urbanoutfitters

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ProvideTextStyle
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

@Composable
fun ParityApp() {
    var tab by remember { mutableStateOf("home") }
    var openItem by remember { mutableStateOf<Int?>(null) }
    var bagCount by remember { mutableIntStateOf(0) }
    BackHandler(enabled = tab == "browse" && openItem != null) { openItem = null }
    val insets = WindowInsets.safeDrawing.union(WindowInsets(top = 64.dp, bottom = 34.dp))
    val navigationInset = WindowInsets.navigationBars.union(WindowInsets(bottom = 34.dp))
    ProvideTextStyle(TextStyle(fontFamily = ParityFont, platformStyle = PlatformTextStyle(includeFontPadding = false))) {
        Column(Modifier.fillMaxSize().background(Brand.surface).drawBehind {
            val bottom = navigationInset.getBottom(this).toFloat()
            drawRect(Color.White, topLeft = Offset(0f, size.height - bottom), size = Size(size.width, bottom))
        }.windowInsetsPadding(insets)) {
            Box(Modifier.weight(1f).fillMaxWidth()) {
                when (tab) {
                    "browse" -> BrowseScreen(openItem, onOpen = { openItem = it }, onConfirm = { bagCount++ })
                    "account" -> AccountScreen()
                    else -> HomeScreen(
                        bagCount = bagCount,
                        openBrowse = { openItem = null; tab = "browse" },
                        openItem = { openItem = it; tab = "browse" },
                    )
                }
            }
            ParityTabBar(tab) { openItem = null; tab = it }
        }
    }
}

@Composable
fun HomeScreen(bagCount: Int, openBrowse: () -> Unit, openItem: (Int) -> Unit) {
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        TopBar("home.topbar", Brand.name, Content.greeting)
        HeroBanner("home.hero", Content.hero, openBrowse)
        Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Content.stats.forEachIndexed { index, stat ->
                val tile = if (index == Content.bagStatIndex && bagCount > 0) {
                    stat.copy(value = "$bagCount ${if (bagCount == 1) "item" else "items"}")
                } else stat
                StatTile("home.stat.$index", tile, Modifier.weight(1f))
            }
        }
        SectionHeader("home.section", Content.sectionTitle)
        for (index in 0 until 2) ItemCard("home.card.$index", Content.items[index]) { openItem(index) }
    }
}

@Composable
fun BrowseScreen(openItem: Int?, onOpen: (Int?) -> Unit, onConfirm: () -> Unit) {
    var query by remember { mutableStateOf("") }
    if (openItem != null) {
        DetailScreen(Content.items[openItem], onBack = { onOpen(null) }, onConfirm = onConfirm)
        return
    }
    Column(Modifier.fillMaxSize().padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        SectionHeader("browse.title", Content.tabs[1].title)
        SearchField("browse.search", Content.searchPlaceholder, query) { query = it }
        Column(
            Modifier.verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).clip(RoundedCornerShape(16.dp)),
            verticalArrangement = Arrangement.spacedBy(1.dp),
        ) {
            Content.items.forEachIndexed { index, item ->
                if (query.isEmpty() || item.title.contains(query, ignoreCase = true)) {
                    ListRow("browse.row.$index", item) { onOpen(index) }
                }
            }
        }
    }
}

@Composable
fun DetailScreen(item: ItemContent, onBack: () -> Unit, onConfirm: () -> Unit) {
    var selected by remember { mutableStateOf(0) }
    var confirmed by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        Row(
            Modifier.padding(start = 20.dp, top = 8.dp).height(28.dp).testTag("detail.back").clickable(onClick = onBack),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            ParityIcon(R.drawable.parity_back, Brand.primary, Modifier.size(18.dp))
            Text("Back", color = Brand.primary, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
        }
        DetailHeader("detail.header", item)
        Box(Modifier.padding(horizontal = 20.dp)) { ValuePill("detail.value", item.value) }
        SectionHeader("detail.options", Content.detail.optionsTitle)
        Row(Modifier.padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Content.detail.options.forEachIndexed { index, option ->
                Chip("detail.option.$index", option, selected == index, Modifier.weight(1f)) { selected = index }
            }
        }
        PrimaryButton("detail.primary", Content.detail.primaryAction) {
            onConfirm()
            confirmed = true
        }
        if (confirmed) ConfirmationBanner("detail.confirmation", Content.detail.confirmation)
    }
}

@Composable
fun AccountScreen() {
    var toggleOn by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SectionHeader("account.title", Content.tabs[2].title)
        ProfileHeader("account.profile", Content.account.name, Content.account.subtitle)
        Column(Modifier.padding(horizontal = 20.dp).clip(RoundedCornerShape(16.dp)), verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Content.account.rows.forEachIndexed { index, row -> SettingsRow("account.row.$index", row) }
        }
        ToggleRow("account.toggle", Content.account.toggle, toggleOn) { toggleOn = !toggleOn }
    }
}
